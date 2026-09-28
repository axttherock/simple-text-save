import { NextRequest, NextResponse } from "next/server";

import { refreshValuationData } from "@/lib/valuation/refresh";
import {
  loadStoredValuationState,
  saveValuationDataset,
} from "@/lib/valuation/storage";

export const maxDuration = 60;

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await refreshValuationData({
      load: loadStoredValuationState,
      save: saveValuationDataset,
    });
    if (result.status === "seeded") {
      console.info("Valuation dataset seeded in persistent storage", {
        source: "Aswath Damodaran / NYU Stern",
        currentDate: result.currentDate,
      });
    } else if (result.status === "updated") {
      console.info("Valuation dataset updated", {
        source: "Aswath Damodaran / NYU Stern",
        oldDate: result.oldDate,
        newDate: result.newDate,
      });
    } else {
      console.info("Valuation dataset already current", {
        source: "Aswath Damodaran / NYU Stern",
        currentDate: result.currentDate,
      });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("Valuation refresh failed; last-known-good data remains active", {
      source: "Aswath Damodaran / NYU Stern",
      error: error instanceof Error ? error.message : "unknown error",
    });
    return NextResponse.json(
      { status: "failed", retainedLastKnownGood: true },
      { status: 503 },
    );
  }
}
