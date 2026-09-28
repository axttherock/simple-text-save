import assert from "node:assert/strict";
import { test } from "node:test";

import * as XLSX from "@e965/xlsx";

import { buildValuationDataset } from "@/lib/valuation/damodaran";
import { FALLBACK_VALUATION_DATASET } from "@/lib/valuation/fallback-data";
import { refreshValuationData } from "@/lib/valuation/refresh";
import { SECTOR_MAPPINGS } from "@/lib/valuation/config";

function workbook(metric: "EV/Sales" | "EV/EBITDA", date: string): ArrayBuffer {
  const industries = [...new Set(Object.values(SECTOR_MAPPINGS).flatMap((item) => item.industries))];
  const header = metric === "EV/Sales"
    ? ["Industry Name", "Number of firms", "Price/Sales", "Net Margin", "EV/Sales"]
    : ["Industry Name", "Number of firms", "EV/EBITDAR&D", "EV/EBITDA"];
  const rows: unknown[][] = [
    ["Date of Analysis:", date],
    ["Created by:", "Aswath Damodaran"],
    header,
    ...industries.map((industry, index) =>
      metric === "EV/Sales"
        ? [industry, index + 10, null, null, 2 + index / 10]
        : [industry, index + 10, null, 10 + index / 10],
    ),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Industry Averages");
  return XLSX.write(book, { type: "array", bookType: "xls" }) as ArrayBuffer;
}

test("parses analysis date, mappings, provenance, and private-company discounts", () => {
  const dataset = buildValuationDataset(
    workbook("EV/Sales", "5-Jan-27"),
    workbook("EV/EBITDA", "5-Jan-27"),
    "2027-01-06T00:00:00.000Z",
  );
  assert.equal(dataset.datasetDate, "2027-01-05");
  assert.deepEqual(dataset.sectors.agency_marketing.mappedIndustries, ["Advertising"]);
  assert.equal(dataset.sectors.agency_marketing.revenueMultiple.discountApplied.mid, 0.25);
  assert.match(dataset.sectors.agency_marketing.revenueMultiple.source.rawFileUrl, /psdata\.xls$/);
});

test("does not overwrite storage when the source date is unchanged", async () => {
  let saves = 0;
  const result = await refreshValuationData({
    load: async () => ({ dataset: FALLBACK_VALUATION_DATASET, persisted: true }),
    fetchLatest: async () => FALLBACK_VALUATION_DATASET,
    save: async () => { saves += 1; },
  });
  assert.deepEqual(result, { status: "unchanged", currentDate: "2026-01-05" });
  assert.equal(saves, 0);
});

test("seeds persistent storage when only the bundled fallback exists", async () => {
  let savedDate: string | null = null;
  const result = await refreshValuationData({
    load: async () => ({ dataset: FALLBACK_VALUATION_DATASET, persisted: false }),
    fetchLatest: async () => FALLBACK_VALUATION_DATASET,
    save: async (dataset) => { savedDate = dataset.datasetDate; },
  });
  assert.deepEqual(result, { status: "seeded", currentDate: "2026-01-05" });
  assert.equal(savedDate, "2026-01-05");
});

test("persists a strictly newer source date", async () => {
  const newer = { ...FALLBACK_VALUATION_DATASET, datasetDate: "2027-01-05" };
  let savedDate: string | null = null;
  const result = await refreshValuationData({
    load: async () => ({ dataset: FALLBACK_VALUATION_DATASET, persisted: true }),
    fetchLatest: async () => newer,
    save: async (dataset) => { savedDate = dataset.datasetDate; },
  });
  assert.deepEqual(result, { status: "updated", oldDate: "2026-01-05", newDate: "2027-01-05" });
  assert.equal(savedDate, "2027-01-05");
});

test("leaves storage untouched when fetching fails", async () => {
  let saves = 0;
  await assert.rejects(
    refreshValuationData({
      load: async () => ({ dataset: FALLBACK_VALUATION_DATASET, persisted: true }),
      fetchLatest: async () => { throw new Error("network down"); },
      save: async () => { saves += 1; },
    }),
    /network down/,
  );
  assert.equal(saves, 0);
});
