// Research exhibit: single-series bar chart in the site's ink and oxblood, with hover/focus values and a data table.
import { useId, useState } from "react";
import type { Exhibit } from "@/lib/research";

/**
 * Editorial bar chart for research exhibits.
 * Single series (navy), optional dashed reference line, supports negatives,
 * hover/focus tooltips, and a data-table view for screen readers and print.
 */
export function ExhibitChart({ exhibit, number }: { exhibit: Exhibit; number?: number }) {
  const [active, setActive] = useState<number | null>(null);
  const titleId = useId();
  const { data, reference } = exhibit;

  const W = 680;
  const H = 320;
  const pad = { top: 28, right: 16, bottom: 46, left: 48 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const values = data.map((d) => d.value).concat(reference ? [reference.value] : []);
  const rawMax = Math.max(0, ...values);
  const rawMin = Math.min(0, ...values);
  const span = rawMax - rawMin || 1;
  const max = rawMax + span * 0.12;
  const min = rawMin < 0 ? rawMin - span * 0.12 : 0;
  const y = (v: number) => pad.top + ((max - v) / (max - min)) * innerH;
  const band = innerW / data.length;
  const barW = Math.min(64, band * 0.62);
  const ticks = niceTicks(min, max, 4);
  const showAllLabels = data.length <= 5;
  const fmt = (v: number) => (Math.abs(v) < 10 && !Number.isInteger(v) ? v.toFixed(2).replace(/0$/, "") : v.toLocaleString("en-US"));

  // Bar path with a 4px rounded data end (top for positive, bottom for negative).
  const barPath = (x: number, v: number) => {
    const y0 = y(0);
    const y1 = y(v);
    const h = Math.abs(y1 - y0);
    const r = Math.min(4, h / 2, barW / 2);
    if (v>= 0) {
      return `M${x},${y0} V${y1 + r} Q${x},${y1} ${x + r},${y1} H${x + barW - r} Q${x + barW},${y1} ${x + barW},${y1 + r} V${y0} Z`;
    }
    return `M${x},${y0} V${y1 - r} Q${x},${y1} ${x + r},${y1} H${x + barW - r} Q${x + barW},${y1} ${x + barW},${y1 - r} V${y0} Z`;
  };

  return (
    <figure className="ob-glass ex-chart">
      <figcaption>
        <p className="ob-kicker">
          Exhibit{number ? ` ${number}` : ""}
          {exhibit.illustrative && <span className="ex-tag"> · Illustrative figures</span>}
        </p>
        <p id={titleId} className="ex-chart-title">{exhibit.title}</p>
        <p className="sp-small">Unit: {exhibit.unit}</p>
      </figcaption>

      <div className="ex-chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} className="ex-chart-svg" role="img" aria-labelledby={titleId}>
          {/* recessive grid */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth={1} />
              <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="var(--color-muted)">
                {fmt(t)}
              </text>
            </g>
          ))}
          <line x1={pad.left} x2={W - pad.right} y1={y(0)} y2={y(0)} stroke="var(--color-ink)" strokeWidth={1.5} />

          {data.map((d, i) => {
            const x = pad.left + band * i + (band - barW) / 2;
            const isActive = active === i;
            return (
              <g
                key={d.label}
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: ${fmt(d.value)} ${exhibit.unit}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="ex-bar"
             >
                {/* larger invisible hit target */}
                <rect x={pad.left + band * i} y={pad.top} width={band} height={innerH} fill="transparent" />
                <path d={barPath(x, d.value)} fill={d.value < 0 ? "var(--color-alert)" : "var(--color-ink)"} opacity={active === null || isActive ? 1 : 0.55} />
                {(showAllLabels || isActive) && (
                  <text
                    x={x + barW / 2}
                    y={d.value>= 0 ? y(d.value) - 8 : y(d.value) + 18}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="600"
                    fill="var(--color-ink)"
                 >
                    {fmt(d.value)}
                  </text>
                )}
                <text x={x + barW / 2} y={H - pad.bottom + 20} textAnchor="middle" fontSize={data.length> 8 ? 11 : 12.5} fontWeight="500" fill="var(--color-muted)">
                  {d.label.length> 22 ? d.label.slice(0, 21) + "…" : d.label}
                </text>
              </g>
            );
          })}

          {reference && (
            <g aria-hidden="true">
              <line x1={pad.left} x2={W - pad.right} y1={y(reference.value)} y2={y(reference.value)} stroke="var(--color-accent)" strokeWidth={2} strokeDasharray="6 5" />
              <text x={W - pad.right} y={y(reference.value) - 7} textAnchor="end" fontSize="12.5" fontWeight="600" fill="var(--color-accent)">
                {reference.label}
              </text>
            </g>
          )}
        </svg>
      </div>

      <p className="sp-small">
        <b>Source:</b> {exhibit.source}
      </p>

      <details className="a-sources">
        <summary>View data table</summary>
        <table className="a-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Value ({exhibit.unit})</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <td>{d.label}</td>
                <td>{fmt(d.value)}</td>
              </tr>
            ))}
            {reference && (
              <tr>
                <td>{reference.label}</td>
                <td>{fmt(reference.value)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function niceTicks(min: number, max: number, count: number) {
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm>= 5 ? 10 : norm>= 2 ? 5 : norm>= 1 ? 2 : 1) * mag;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 1000) / 1000 || 0); // `|| 0` avoids a "-0" label
  return ticks;
}
