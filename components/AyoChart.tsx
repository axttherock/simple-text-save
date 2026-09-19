import { AyoChart as AyoChartData } from "@/lib/advisor/types";

export default function AyoChart({ chart }: { chart: AyoChartData }) {
  const max = Math.max(...chart.items.map((item) => item.value), 1);

  return (
    <figure className="ayo-chart" aria-label={chart.title}>
      <figcaption>
        <span className="title">{chart.title}</span>
        <span className="mono-fine">{chart.unit}</span>
      </figcaption>
      <div className="ayo-bars">
        {chart.items.map((item) => (
          <div className="ayo-bar-row" key={`${item.label}-${item.value}`}>
            <span className="ayo-bar-label">{item.label}</span>
            <span className="ayo-bar-track" aria-hidden="true">
              <span
                className="ayo-bar-fill"
                style={{ width: `${Math.max(5, (item.value / max) * 100)}%` }}
              />
            </span>
            <strong>
              {item.value.toLocaleString()} {chart.unit}
            </strong>
          </div>
        ))}
      </div>
      <p className="fine">{chart.note}</p>
    </figure>
  );
}

