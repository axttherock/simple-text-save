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

/**
 * Keeps a header row on one line with nothing overlapping, in every language and at every width.
 * If two items in the row touch, it hides items in `order` one at a time (tagline first, then the least
 * important links) and adds `collapsedClass` to the header so the menu button appears. Re-checks on resize,
 * when fonts load and when the language changes the text.
 */
export function useFitRow(headerSelector: string, rowItems: string, order: string[], collapsedClass = "is-collapsed") {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(headerSelector);
    if (!header) return;
    let frame = 0;
    const visible = (el: Element) => (el as HTMLElement).offsetParent !== null && el.getBoundingClientRect().width > 0;
    const crowded = () => {
      const rects = Array.from(header.querySelectorAll(rowItems)).filter(visible).map((el) => el.getBoundingClientRect());
      const mid = header.getBoundingClientRect().top + header.getBoundingClientRect().height / 2;
      const row = rects.filter((r) => r.top < mid && r.bottom > mid).sort((a, b) => a.left - b.left);
      for (let k = 1; k < row.length; k++) if (row[k].left < row[k - 1].right + 6) return true;
      return row.length > 0 && (row[row.length - 1].right > window.innerWidth || row[0].left < 0);
    };
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        header.querySelectorAll("[data-fit-hide]").forEach((el) => el.removeAttribute("data-fit-hide"));
        let hiddenLink = false;
        for (const sel of order) {
          if (!crowded()) break;
          const el = header.querySelector(sel);
          if (!el || !visible(el)) continue;
          el.setAttribute("data-fit-hide", "");
          if (!/tagline/.test(sel)) hiddenLink = true;
        }
        header.classList.toggle(collapsedClass, hiddenLink);
      });
    };
    const ro = new ResizeObserver(fit);
    ro.observe(header);
    const mo = new MutationObserver(fit);
    mo.observe(header, { subtree: true, characterData: true, childList: true });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
    document.fonts?.ready.then(fit);
    fit();
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(frame); };
  }, [headerSelector, rowItems, order, collapsedClass]);
}

/** Sub-pages: sections below the fold fade up 24px once as they scroll into view. */
export function useRevealSections() {
  useEffect(() => {
    if (reduced() || typeof IntersectionObserver === "undefined") return;
    let io: IntersectionObserver | null = null;
    const run = () => {
      io?.disconnect();
      const vh = window.innerHeight;
      const nodes = Array.from(document.querySelectorAll<HTMLElement>(".sp-main > .sp-section, .sp-main > .sp-pair, .sp-main > .sp-cards, .sp-main > .sp-cta, .sp-main > .be-grid"))
        .filter((n) => !n.classList.contains("is-in") && n.getBoundingClientRect().top > vh);
      nodes.forEach((n) => n.classList.add("m-reveal"));
      io = new IntersectionObserver(
        (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io?.unobserve(en.target); } }),
        { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
      );
      nodes.forEach((n) => io!.observe(n));
    };
    run();
    // Client-side navigation swaps the page content: look again after each route change.
    const onNav = () => window.setTimeout(run, 60);
    window.addEventListener("popstate", onNav);
    const mo = new MutationObserver(() => onNav());
    const main = document.querySelector("body");
    if (main) mo.observe(main, { childList: true });
    return () => { io?.disconnect(); mo.disconnect(); window.removeEventListener("popstate", onNav); };
  }, []);
}

/** Hero: the panels behind the example card tilt a few degrees towards the mouse (fine pointers only). */
export function useHeroTilt(stageSelector: string) {
  useEffect(() => {
    if (reduced() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const stage = document.querySelector<HTMLElement>(stageSelector);
    const hero = stage?.closest<HTMLElement>("section");
    if (!stage || !hero) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        stage.querySelectorAll<HTMLElement>(".a-hero-panel").forEach((p, k) => {
          const depth = k + 1;
          p.style.setProperty("--ry", `${(x * 4 * depth).toFixed(2)}deg`);
          p.style.setProperty("--rx", `${(-y * 3 * depth).toFixed(2)}deg`);
        });
      });
    };
    const onLeave = () => stage.querySelectorAll<HTMLElement>(".a-hero-panel").forEach((p) => { p.style.setProperty("--ry", "0deg"); p.style.setProperty("--rx", "0deg"); });
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    return () => { hero.removeEventListener("pointermove", onMove); hero.removeEventListener("pointerleave", onLeave); cancelAnimationFrame(frame); };
  }, [stageSelector]);
}
