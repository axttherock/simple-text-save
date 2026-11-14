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
