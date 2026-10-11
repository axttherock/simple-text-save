export interface FocusLine {
  id: string;
  name: string;
  revenue: number;
}

export interface FocusResultRow extends FocusLine {
  share: number;
  cumulativeShare: number;
  inTopSlice: boolean;
}

export interface FocusFinderResult {
  rows: FocusResultRow[];
  topSliceCount: number;
  topSliceShare: number;
  topSliceLineLabel: string;
  isConcentrated: boolean;
}

export function calculateFocusFinder(lines: FocusLine[]): FocusFinderResult | null {
  const valid = lines.filter((line) => Number.isFinite(line.revenue) && line.revenue > 0);
  if (valid.length === 0) return null;

  const total = valid.reduce((sum, line) => sum + line.revenue, 0);
  const sorted = [...valid].sort((left, right) => right.revenue - left.revenue);
  let running = 0;
  let topSliceCount = 0;
  let topSliceShare = 0;

  const rows: FocusResultRow[] = sorted.map((line, index) => {
    running += line.revenue;
    const cumulativeShare = running / total;
    if (topSliceCount === 0 && cumulativeShare >= 0.8) {
      topSliceCount = index + 1;
      topSliceShare = cumulativeShare;
    }
    return {
      ...line,
      share: line.revenue / total,
      cumulativeShare,
      inTopSlice: false,
    };
  });

  const evenSpreadCutoff = Math.max(1, Math.ceil(sorted.length * 0.2));
  const isConcentrated = topSliceCount > 0 && topSliceCount <= evenSpreadCutoff + 1;
  const finalTopCount = topSliceCount || evenSpreadCutoff;
  rows.forEach((row, index) => {
    row.inTopSlice = index < finalTopCount;
  });

  return {
    rows,
    topSliceCount: finalTopCount,
    topSliceShare: topSliceShare || rows[finalTopCount - 1]?.cumulativeShare || 0,
    topSliceLineLabel: `top ${finalTopCount} of ${sorted.length}`,
    isConcentrated,
  };
}
