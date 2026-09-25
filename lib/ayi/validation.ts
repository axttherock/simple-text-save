import type { SourcedNumber } from "@/lib/ayi/types";

// Phase 2 safety extension: fail fast on impossible calculator inputs before applying the spec formulas.

export function nonNegative(name: string, input: SourcedNumber): number {
  if (!Number.isFinite(input.value) || input.value < 0) {
    throw new RangeError(`${name} cannot be below zero. Use zero or the amount you actually expect.`);
  }
  return input.value;
}

export function positive(name: string, input: SourcedNumber): number {
  const value = nonNegative(name, input);
  if (value === 0) throw new RangeError(`${name} needs to be more than zero so Ayi can compare it.`);
  return value;
}

export function percentage(name: string, input: SourcedNumber): number {
  const value = nonNegative(name, input);
  if (value > 100) throw new RangeError(`${name} cannot be more than 100%.`);
  return value / 100;
}

export function round(value: number, decimals = 2): number {
  const multiplier = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * multiplier) / multiplier;
}

export function money(value: number): string {
  const absolute = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? "-" : ""}$${absolute}`;
}
