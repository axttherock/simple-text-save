// Number formatting for Decision Lab results. "Unavailable" rather than a made-up number.
export function fmt(n: number) {
  if (!Number.isFinite(n)) return "Unavailable";
  const v = Math.round(n);
  return (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
}
export const pct = (n: number | null) => (n === null || !Number.isFinite(n) ? "Unavailable" : `${(n * 100).toFixed(1)}%`);
export const monthText = (m: number | null, horizon = 60) => (m === null ? `Not within ${horizon} months` : m === 0 ? "Now" : `Month ${m}`);
