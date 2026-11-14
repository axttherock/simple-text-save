// The big "As" laurel logo behind the home page.
// Light theme: a faint maroon print. Dark theme: polished gold with a slow light sweep and twinkling glitter.
import { useEffect, useRef, useState } from "react";
import { AS_PATH, stretchArms } from "./as-mark";
import { WREATH_LINES, WREATH_STARS } from "./wreath";

// The letters breathe between 94% and 105% as you scroll (styles.css, m-letters); the arms are sized for the
// smallest step so the curls always reach the screen edges.
const MIN_LETTER_SCALE = 0.94;

// Fixed positions (percent of the logo box) so server and browser render the same glitter.
const SPARKS: [number, number, number, number][] = (() => {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: [number, number, number, number][] = [];
  for (let k = 0; k < 34; k++) {
    // Mostly along the wreath ring, a few over the letters.
    const ang = r() * Math.PI * 2;
    const ring = k % 5 === 0 ? r() * 0.35 : 0.72 + r() * 0.3;
    const x = 50 + Math.cos(ang) * ring * 38;
    const y = 52 + Math.sin(ang) * ring * 46;
    out.push([+x.toFixed(1), +y.toFixed(1), +(9 + r() * 14).toFixed(1), +(r() * 7).toFixed(2)]);
  }
  return out;
})();

export function Watermark() {
  const box = useRef<HTMLDivElement>(null);
  const [reach, setReach] = useState(0);
  useEffect(() => {
    const fit = () => {
      const w = box.current?.offsetWidth;
      if (!w) return;
      const units = w / 1400; // screen pixels per logo unit
      const halfScreen = window.innerWidth / 2 / units / MIN_LETTER_SCALE;
      setReach(Math.max(0, Math.ceil(halfScreen - 686 + 2))); // 686 = centre to the tip of each curl
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <div className="a-watermark" aria-hidden="true">
      <svg className="a-wm-defs" width="0" height="0" focusable="false">
        <defs>
          {/* Polished 24k gold: deep bronze shadows, rich gold body, champagne highlights. Static, so scrolling stays smooth. */}
          <linearGradient id="wm-gold" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="700" y2="467">
            <stop offset="0" stopColor="#5a3b10" />
            <stop offset=".14" stopColor="#9c6d1c" />
            <stop offset=".3" stopColor="#d9ac44" />
            <stop offset=".42" stopColor="#f6dd8f" />
            <stop offset=".5" stopColor="#fff6d2" />
            <stop offset=".58" stopColor="#f1d27c" />
            <stop offset=".72" stopColor="#c38f2c" />
            <stop offset=".86" stopColor="#8a5e18" />
            <stop offset="1" stopColor="#c9993a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="a-wm-box" ref={box}>
        {/* Two layers, so the graphics chip can turn the wreath and zoom the letters without redrawing them. */}
        <svg className="a-wm-layer a-wm-wreath" viewBox="0 0 1400 934" focusable="false">
          <path className="a-wm-line" d={WREATH_LINES} />
          <path className="a-wm-stars" d={WREATH_STARS} />
        </svg>
        <svg className="a-wm-layer a-wm-letters" viewBox="0 0 1400 934" focusable="false">
          <path className="a-wm-letter" fillRule="evenodd" d={stretchArms(AS_PATH, reach)} />
        </svg>
        <div className="a-wm-sparks">
          {SPARKS.map(([x, y, size, delay], k) => (
            <i key={k} style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, margin: `${-size / 2}px 0 0 ${-size / 2}px`, animationDelay: `${delay}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
