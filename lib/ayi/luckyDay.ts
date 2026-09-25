import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";
import { nonNegative, positive, round } from "@/lib/ayi/validation";

export interface LuckyDayInput {
  bestDay: SourcedNumber;
  normalDay: SourcedNumber;
}

export interface LuckyDayResult {
  bestDay: number;
  normalDay: number;
  luckyMultiple: number;
}

export function luckyDay(input: LuckyDayInput): AyiCalculatorOutput<LuckyDayResult> {
  const bestDay = nonNegative("Best day", input.bestDay);
  const normalDay = positive("Normal day", input.normalDay);
  const luckyMultiple = bestDay / normalDay;
  const result: LuckyDayResult = {
    bestDay: round(bestDay),
    normalDay: round(normalDay),
    luckyMultiple: round(luckyMultiple, 2),
  };

  if (luckyMultiple > 1.5) {
    return {
      result,
      mood: "thinking",
      message: `Your best day was ${result.luckyMultiple}x a normal day — that's likely a one-off (a festival, a holiday, a lucky rush). Plan your prices and stock around your normal day, not your best one — treat anything extra as a bonus.`,
    };
  }

  if (luckyMultiple <= 1.3) {
    return {
      result,
      mood: "happy",
      message:
        "Your best day wasn't wildly different from normal — a good sign your business is steady, not a fluke.",
    };
  }

  return {
    result,
    mood: "thinking",
    message: `Your best day was ${result.luckyMultiple}x normal. There is some variation, so plan around the normal day and treat the extra as a bonus.`,
  };
}
