import { fetchLatestDamodaranDataset } from "@/lib/valuation/damodaran";
import type { ValuationDataset } from "@/lib/valuation/types";

interface RefreshDependencies {
  load: () => Promise<ValuationDataset>;
  save: (dataset: ValuationDataset) => Promise<void>;
  fetchLatest?: () => Promise<ValuationDataset>;
}

export type RefreshResult =
  | { status: "updated"; oldDate: string; newDate: string }
  | { status: "unchanged"; currentDate: string };

export async function refreshValuationData({
  load,
  save,
  fetchLatest = fetchLatestDamodaranDataset,
}: RefreshDependencies): Promise<RefreshResult> {
  const current = await load();
  const latest = await fetchLatest();
  if (latest.datasetDate <= current.datasetDate) {
    return { status: "unchanged", currentDate: current.datasetDate };
  }
  await save(latest);
  return { status: "updated", oldDate: current.datasetDate, newDate: latest.datasetDate };
}
