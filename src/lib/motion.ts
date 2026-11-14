// Small pieces of motion that CSS alone cannot do: the cursor spotlight on cards and the stat count-up.
import { useEffect } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPOT = ".a-plan, .sp-card, .a-card, .ob-case, .a-offer, .be-result";

/** Cards light up softly under the cursor: sets --mx/--my on the card being hovered (mouse only). */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(SPOT);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
}

/** Numbers such as "97%" count up from zero the first time they scroll into view. */
export function useCountUp(selector: string) {
  useEffect(() => {
    if (reduced() || typeof IntersectionObserver === "undefined") return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const node = Array.from(en.target.childNodes).find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue ?? ""));
        const m = node?.nodeValue?.match(/^(\D*)(\d+)(.*)$/);
        if (!node || !m) return;
        const [, pre, num, post] = m;
        const target = Number(num);
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1100);
          node.nodeValue = `${pre}${Math.round(target * (1 - Math.pow(1 - p, 3)))}${post}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
      { threshold: 0.6 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector]);
}

const DETAILS = "details.a-acc, details.a-sources, details.ob-case";

/** Cards, FAQ answers and "What's included" glide open and closed in every browser.
 *  Chrome does this in CSS (interpolate-size); Safari and Firefox get the same glide from here. */
export function useSmoothDetails() {
  useEffect(() => {
    if (CSS.supports?.("interpolate-size", "allow-keywords")) return;
    const running = new WeakMap<HTMLDetailsElement, Animation>();
    const onClick = (e: MouseEvent) => {
      const summary = (e.target as HTMLElement | null)?.closest?.("summary");
      const d = summary?.parentElement;
      if (!summary || !(d instanceof HTMLDetailsElement) || !d.matches(DETAILS) || summary !== d.firstElementChild) return;
      e.preventDefault();
      running.get(d)?.cancel();
      const startH = d.offsetHeight;
      const closing = d.open;
      if (!closing) d.open = true;
      let endH = d.offsetHeight;
      if (closing) { d.open = false; endH = d.offsetHeight; d.open = true; }
      d.style.overflow = "hidden";
      const a = d.animate([{ height: `${startH}px` }, { height: `${endH}px` }], { duration: 420, easing: "cubic-bezier(.6, 0, .2, 1)" });
      const body = Array.from(d.children).filter((c) => c !== summary) as HTMLElement[];
      if (!closing) body.forEach((b) => b.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "ease-out" }));
      running.set(d, a);
      a.onfinish = () => { if (closing) d.open = false; d.style.overflow = ""; running.delete(d); };
      a.oncancel = () => { d.style.overflow = ""; };
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
