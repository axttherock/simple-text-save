import "server-only";

import { list, put } from "@vercel/blob";

import { FALLBACK_VALUATION_DATASET } from "@/lib/valuation/fallback-data";
import type { ValuationDataset } from "@/lib/valuation/types";

const DATA_PATH = "valuation/damodaran-latest.json";

function isValuationDataset(value: unknown): value is ValuationDataset {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ValuationDataset>;
  return (
    candidate.schemaVersion === 1 &&
    typeof candidate.datasetDate === "string" &&
    typeof candidate.refreshedAt === "string" &&
    Boolean(candidate.sectors) &&
    typeof candidate.sectors === "object"
  );
}

export interface StoredValuationState {
  dataset: ValuationDataset;
  persisted: boolean;
}

export async function loadStoredValuationState(): Promise<StoredValuationState> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return { dataset: FALLBACK_VALUATION_DATASET, persisted: false };
  }
  try {
    const result = await list({ prefix: DATA_PATH, limit: 1 });
    const blob = result.blobs.find((item) => item.pathname === DATA_PATH);
    if (!blob) return { dataset: FALLBACK_VALUATION_DATASET, persisted: false };
    const response = await fetch(`${blob.url}?v=${blob.uploadedAt.getTime()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error(`stored dataset returned HTTP ${response.status}`);
    const dataset: unknown = await response.json();
    if (!isValuationDataset(dataset)) throw new Error("stored dataset failed validation");
    return { dataset, persisted: true };
  } catch (error) {
    console.error("Valuation data read failed; serving bundled last-known-good data", {
      error: error instanceof Error ? error.message : "unknown error",
      fallbackDate: FALLBACK_VALUATION_DATASET.datasetDate,
    });
    return { dataset: FALLBACK_VALUATION_DATASET, persisted: false };
  }
}

export async function loadStoredValuationDataset(): Promise<ValuationDataset> {
  return (await loadStoredValuationState()).dataset;
}

export async function saveValuationDataset(dataset: ValuationDataset): Promise<void> {
  await put(DATA_PATH, JSON.stringify(dataset), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    contentType: "application/json",
  });
}
