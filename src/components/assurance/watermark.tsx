// The big "As" laurel logo behind the home page.
// Light theme: a faint maroon print. Dark theme: polished gold with a slow light sweep and twinkling glitter.
import { AsMark } from "./as-mark";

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
  return (
    <div className="a-watermark" aria-hidden="true">
      <svg className="a-wm-defs" width="0" height="0" focusable="false">
        <defs>
          {/* Polished 24k gold: deep bronze shadows, rich gold body, champagne highlights; the bands drift slowly. */}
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
            <animateTransform attributeName="gradientTransform" type="translate" values="0 0; 1400 934" dur="10s" repeatCount="indefinite" />
          </linearGradient>
        </defs>
      </svg>
      <div className="a-wm-box">
        <AsMark className="a-watermark-mark" tails />
        <div className="a-wm-sparks">
          {SPARKS.map(([x, y, size, delay], k) => (
            <i key={k} style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, margin: `${-size / 2}px 0 0 ${-size / 2}px`, animationDelay: `${delay}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
