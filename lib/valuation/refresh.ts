import { fetchLatestDamodaranDataset } from "@/lib/valuation/damodaran";
import type { StoredValuationState } from "@/lib/valuation/storage";
import type { ValuationDataset } from "@/lib/valuation/types";

interface RefreshDependencies {
  load: () => Promise<StoredValuationState>;
  save: (dataset: ValuationDataset) => Promise<void>;
  fetchLatest?: () => Promise<ValuationDataset>;
}

export type RefreshResult =
  | { status: "seeded"; currentDate: string }
  | { status: "updated"; oldDate: string; newDate: string }
  | { status: "unchanged"; currentDate: string };

export async function refreshValuationData({
  load,
  save,
  fetchLatest = fetchLatestDamodaranDataset,
}: RefreshDependencies): Promise<RefreshResult> {
  const current = await load();
  const latest = await fetchLatest();
  if (!current.persisted) {
    await save(latest);
    return { status: "seeded", currentDate: latest.datasetDate };
  }
  if (latest.datasetDate <= current.dataset.datasetDate) {
    return { status: "unchanged", currentDate: current.dataset.datasetDate };
  }
  await save(latest);
  return {
    status: "updated",
    oldDate: current.dataset.datasetDate,
    newDate: latest.datasetDate,
  };
}
