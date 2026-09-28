import * as XLSX from "@e965/xlsx";

import {
  DAMODARAN_EBITDA_FILE_URL,
  DAMODARAN_EBITDA_PAGE_URL,
  DAMODARAN_REVENUE_FILE_URL,
  DAMODARAN_REVENUE_PAGE_URL,
  PRIVATE_COMPANY_DISCOUNTS,
  SECTOR_MAPPINGS,
} from "@/lib/valuation/config";
import type {
  MultipleRange,
  SourcedMultipleRange,
  ValuationDataset,
  ValuationSource,
  ValuationSector,
} from "@/lib/valuation/types";

interface IndustryMetric {
  firms: number;
  value: number;
}

interface ParsedWorkbook {
  datasetDate: string;
  industries: Map<string, IndustryMetric>;
}

const SECTORS = Object.keys(SECTOR_MAPPINGS) as ValuationSector[];

function toIsoDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error("Damodaran workbook is missing its analysis date.");
  }
  const parsed = new Date(`${String(value)} UTC`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Damodaran workbook has an unreadable analysis date: ${String(value)}`);
  }
  return parsed.toISOString().slice(0, 10);
}

function positiveNumberOrNull(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function parseDamodaranWorkbook(
  bytes: ArrayBuffer,
  metricHeader: "EV/Sales" | "EV/EBITDA",
): ParsedWorkbook {
  const workbook = XLSX.read(bytes, { type: "array", cellDates: true });
  const sheet = workbook.Sheets["Industry Averages"];
  if (!sheet) throw new Error("Damodaran workbook has no Industry Averages sheet.");

  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: null,
  });
  const dateRow = rows.find((row) =>
    typeof row[0] === "string" && /date (updated|of analysis)/i.test(row[0]),
  );
  if (!dateRow) throw new Error("Damodaran workbook is missing its Date updated/Date of Analysis field.");

  const headerIndex = rows.findIndex((row) => row[0] === "Industry Name");
  if (headerIndex < 0) throw new Error("Damodaran workbook is missing the industry header row.");
  const headers = rows[headerIndex];
  const firmsIndex = headers.findIndex((value) => value === "Number of firms");
  const metricIndex = headers.findIndex((value) => value === metricHeader);
  if (firmsIndex < 0 || metricIndex < 0) {
    throw new Error(`Damodaran workbook is missing ${metricHeader}.`);
  }

  const industries = new Map<string, IndustryMetric>();
  for (const row of rows.slice(headerIndex + 1)) {
    if (typeof row[0] !== "string" || !row[0].trim()) continue;
    const firms = positiveNumberOrNull(row[firmsIndex]);
    const value = positiveNumberOrNull(row[metricIndex]);
    // Negative/NA aggregate multiples occur when a full industry has negative EBITDA.
    // They are unusable for this estimator, so skip them; mapped rows are required below.
    if (firms === null || value === null) continue;
    industries.set(row[0].trim(), {
      firms,
      value,
    });
  }
  return { datasetDate: toIsoDate(dateRow[1]), industries };
}

function roundMultiple(value: number): number {
  return Math.round(value * 100) / 100;
}

function weightedMetric(
  industries: Map<string, IndustryMetric>,
  names: string[],
): number {
  let weightedTotal = 0;
  let firms = 0;
  for (const name of names) {
    const metric = industries.get(name);
    if (!metric) throw new Error(`Damodaran workbook no longer contains mapped industry: ${name}`);
    weightedTotal += metric.value * metric.firms;
    firms += metric.firms;
  }
  return weightedTotal / firms;
}

function discountedRange(publicCompanyBase: number): MultipleRange {
  return {
    low: roundMultiple(publicCompanyBase * (1 - PRIVATE_COMPANY_DISCOUNTS.low)),
    mid: roundMultiple(publicCompanyBase * (1 - PRIVATE_COMPANY_DISCOUNTS.mid)),
    high: roundMultiple(publicCompanyBase * (1 - PRIVATE_COMPANY_DISCOUNTS.high)),
  };
}

function sourcedRange(
  publicCompanyBase: number,
  source: ValuationSource,
): SourcedMultipleRange {
  return {
    ...discountedRange(publicCompanyBase),
    publicCompanyBase: roundMultiple(publicCompanyBase),
    discountApplied: { ...PRIVATE_COMPANY_DISCOUNTS },
    source,
  };
}

export function buildValuationDataset(
  revenueWorkbook: ArrayBuffer,
  ebitdaWorkbook: ArrayBuffer,
  refreshedAt = new Date().toISOString(),
): ValuationDataset {
  const revenue = parseDamodaranWorkbook(revenueWorkbook, "EV/Sales");
  const ebitda = parseDamodaranWorkbook(ebitdaWorkbook, "EV/EBITDA");
  if (revenue.datasetDate !== ebitda.datasetDate) {
    throw new Error(
      `Damodaran workbook dates do not match (${revenue.datasetDate} vs ${ebitda.datasetDate}); keeping the last-known-good dataset.`,
    );
  }

  const revenueSource: ValuationSource = {
    name: "Aswath Damodaran / NYU Stern",
    datasetDate: revenue.datasetDate,
    geography: "United States",
    companyType: "Public companies",
    pageUrl: DAMODARAN_REVENUE_PAGE_URL,
    rawFileUrl: DAMODARAN_REVENUE_FILE_URL,
  };
  const ebitdaSource: ValuationSource = {
    ...revenueSource,
    pageUrl: DAMODARAN_EBITDA_PAGE_URL,
    rawFileUrl: DAMODARAN_EBITDA_FILE_URL,
  };

  return {
    schemaVersion: 1,
    datasetDate: revenue.datasetDate,
    refreshedAt,
    sectors: Object.fromEntries(
      SECTORS.map((sector) => {
        const mapping = SECTOR_MAPPINGS[sector];
        return [
          sector,
          {
            label: mapping.label,
            mappedIndustries: [...mapping.industries],
            mappingRationale: mapping.rationale,
            revenueMultiple: sourcedRange(
              weightedMetric(revenue.industries, mapping.industries),
              revenueSource,
            ),
            ebitdaMultiple: sourcedRange(
              weightedMetric(ebitda.industries, mapping.industries),
              ebitdaSource,
            ),
          },
        ];
      }),
    ) as ValuationDataset["sectors"],
  };
}

export async function fetchLatestDamodaranDataset(
  fetchImpl: typeof fetch = fetch,
): Promise<ValuationDataset> {
  const fetchWorkbook = async (url: string): Promise<ArrayBuffer> => {
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`Damodaran download failed with HTTP ${response.status}.`);
    return response.arrayBuffer();
  };
  const [revenue, ebitda] = await Promise.all([
    fetchWorkbook(DAMODARAN_REVENUE_FILE_URL),
    fetchWorkbook(DAMODARAN_EBITDA_FILE_URL),
  ]);
  return buildValuationDataset(revenue, ebitda);
}
