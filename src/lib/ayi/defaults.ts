/**
 * Current as of 2026: a rough annual return available from low-risk cash savings.
 * Review this periodically as ordinary savings rates change; it is not a permanent financial constant.
 */
export const SAFE_MONEY_RATE = 0.035;

/**
 * Current as of 2026: a general planning reserve, not a jurisdiction-specific tax calculation.
 * Review this periodically and always tell users to confirm their exact percentage with a tax professional.
 */
export const TAX_RESERVE_DEFAULT = 0.25;

export const OPERATING_WEEKS_PER_YEAR = 50;
export const WEEKS_PER_MONTH = 4.33;

export const RISK_BUFFERS = {
  "pretty-safe": 0.03,
  "a-bit-risky": 0.07,
  "really-risky": 0.12,
} as const;

export type AyiRiskLevel = keyof typeof RISK_BUFFERS;

/** Values within ten percent of the comparison bar are described as a close call. */
export const CLOSE_CALL_TOLERANCE = 0.1;

/**
 * Editable starting estimates for Calculator 2.
 * These are convenience defaults, not promises about how long a particular asset will last.
 */
export const ASSET_LIFESPANS = [
  { value: "cart-or-stall", label: "Cart or stall", defaultValue: 8 },
  { value: "fridge-or-freezer", label: "Fridge or freezer", defaultValue: 10 },
  { value: "cooking-equipment", label: "Cooking equipment", defaultValue: 5 },
  { value: "phone-or-laptop", label: "Phone or laptop", defaultValue: 3 },
  { value: "vehicle", label: "Vehicle", defaultValue: 10 },
  { value: "something-else", label: "Something else", defaultValue: 5 },
] as const;

export type AyiAssetType = (typeof ASSET_LIFESPANS)[number]["value"];

/** Suggested rows for Calculator 3's optional item-by-item bill entry. */
export const BILL_CATEGORIES = [
  "Rent",
  "Ice / supplies",
  "Gas",
  "Wages",
  "Supplier tab",
] as const;
