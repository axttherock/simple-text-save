// Decision Contracts deliberately stay separate from lib/journal.ts. The journal stores compact
// evidence-analysis entries, while contracts come from Ayo sessions and Pressure-Tests. Phase C
// records that source explicitly instead of inventing a journal entry or confidence level.

const DECISION_CONTRACT_KEY = "ayam_decision_contracts";
const MAX_CONTRACTS = 50;

export interface DecisionEvidenceStatus {
  known: string[];
  assumed: string[];
  missing: string[];
  needsVerification: string[];
}

export interface DecisionScenarios {
  downside: string;
  base: string;
  upside: string;
}

export type DecisionContractSource = "ayo_session" | "pressure_test" | "legacy";
export type DecisionOutcomeAssessment = "better_than_expected" | "as_expected" | "worse_than_expected";
export type AssumptionResult = "held" | "failed" | "unclear";
export type ConditionResult = "triggered" | "not_triggered" | "unclear";
export type LessonTheme =
  | "demand"
  | "pricing_margin"
  | "execution_capacity"
  | "timing"
  | "cash_flow"
  | "evidence_quality"
  | "external_change"
  | "reversibility"
  | "other";

export const DECISION_LESSON_THEMES: readonly LessonTheme[] = [
  "demand",
  "pricing_margin",
  "execution_capacity",
  "timing",
  "cash_flow",
  "evidence_quality",
  "external_change",
  "reversibility",
  "other",
];

const LESSON_THEMES = new Set<LessonTheme>(DECISION_LESSON_THEMES);

export interface AssumptionReview {
  assumption: string;
  result: AssumptionResult;
}

export interface DecisionContract {
  id: string;
  recommendedAction: string;
  strongestEvidence: string;
  evidenceStatus: DecisionEvidenceStatus;
  reversalThreshold: string;
  scenarios: DecisionScenarios;
  reversibilityScore: number;
  reversibilityLabel: string;
  smallestSafeExperiment: string;
  stopCondition: string;
  reviewDate: string;
  expectedOutcome: string;
  actualOutcome: string | null;
  outcomeAssessment: DecisionOutcomeAssessment | null;
  whatChanged: string | null;
  lessonLearned: string | null;
  assumptionReviews: AssumptionReview[];
  reversalThresholdResult: ConditionResult | null;
  stopConditionResult: ConditionResult | null;
  lessonThemes: LessonTheme[];
  reviewedAt: string | null;
  source: DecisionContractSource;
  createdAt: string;
  updatedAt: string;
}

export type NewDecisionContract = Omit<
  DecisionContract,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "actualOutcome"
  | "outcomeAssessment"
  | "whatChanged"
  | "lessonLearned"
  | "assumptionReviews"
  | "reversalThresholdResult"
  | "stopConditionResult"
  | "lessonThemes"
  | "reviewedAt"
>;

export interface DecisionContractStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function browserStorage(): DecisionContractStorage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

function validIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());
}

function normalizedText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizeAssumptionReviews(
  value: unknown,
  assumptions: string[],
): AssumptionReview[] {
  if (!Array.isArray(value)) return [];
  const canonical = new Map(assumptions.map((assumption) => [normalizedText(assumption), assumption]));
  const seen = new Set<string>();
  const reviews: AssumptionReview[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || !("assumption" in item) || !("result" in item)) continue;
    if (typeof item.assumption !== "string") continue;
    if (item.result !== "held" && item.result !== "failed" && item.result !== "unclear") continue;
    const key = normalizedText(item.assumption);
    const assumption = canonical.get(key);
    if (!assumption || seen.has(key)) continue;
    seen.add(key);
    reviews.push({ assumption, result: item.result });
  }
  return reviews;
}

function assertValid(contract: DecisionContract): void {
  const requiredText = [
    contract.recommendedAction,
    contract.strongestEvidence,
    contract.reversalThreshold,
    contract.scenarios.downside,
    contract.scenarios.base,
    contract.scenarios.upside,
    contract.smallestSafeExperiment,
    contract.stopCondition,
    contract.expectedOutcome,
  ];
  if (requiredText.some((value) => !value.trim())) {
    throw new Error("Decision Contract required fields cannot be empty.");
  }
  if (!Number.isInteger(contract.reversibilityScore) || contract.reversibilityScore < 1 || contract.reversibilityScore > 10) {
    throw new Error("Decision Contract reversibilityScore must be an integer from 1 to 10.");
  }
  if (!contract.reversibilityLabel.trim()) {
    throw new Error("Decision Contract reversibilityLabel is required.");
  }
  if (!validIsoDate(contract.reviewDate)) {
    throw new Error("Decision Contract reviewDate must be an ISO date (YYYY-MM-DD).");
  }
  if (!(["ayo_session", "pressure_test", "legacy"] as const).includes(contract.source)) {
    throw new Error("Decision Contract source is invalid.");
  }
  if (normalizeAssumptionReviews(contract.assumptionReviews, contract.evidenceStatus.assumed).length !== contract.assumptionReviews.length) {
    throw new Error("Assumption reviews must be unique and match the contract's recorded assumptions.");
  }
  if (contract.reversalThresholdResult !== null && !(["triggered", "not_triggered", "unclear"] as const).includes(contract.reversalThresholdResult)) {
    throw new Error("Decision Contract reversal threshold result is invalid.");
  }
  if (contract.stopConditionResult !== null && !(["triggered", "not_triggered", "unclear"] as const).includes(contract.stopConditionResult)) {
    throw new Error("Decision Contract stop condition result is invalid.");
  }
  if (new Set(contract.lessonThemes).size !== contract.lessonThemes.length || contract.lessonThemes.some((theme) => !LESSON_THEMES.has(theme))) {
    throw new Error("Decision Contract lesson themes are invalid.");
  }
  if (contract.lessonLearned?.trim() && contract.lessonThemes.length === 0) {
    throw new Error("Choose at least one lesson theme when recording a lesson.");
  }
}

function read(storage: DecisionContractStorage | null = browserStorage()): DecisionContract[] {
  if (!storage) return [];
  try {
    const parsed: unknown = JSON.parse(storage.getItem(DECISION_CONTRACT_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return (parsed as Partial<DecisionContract>[])
      .filter((contract): contract is Partial<DecisionContract> & { id: string } => typeof contract.id === "string")
      .map((contract) => ({
        ...contract,
        actualOutcome: typeof contract.actualOutcome === "string" ? contract.actualOutcome : null,
        outcomeAssessment: contract.outcomeAssessment ?? null,
        whatChanged: typeof contract.whatChanged === "string" ? contract.whatChanged : null,
        lessonLearned: typeof contract.lessonLearned === "string" ? contract.lessonLearned : null,
        assumptionReviews: normalizeAssumptionReviews(
          contract.assumptionReviews,
          contract.evidenceStatus?.assumed ?? [],
        ),
        reversalThresholdResult: contract.reversalThresholdResult === "triggered" ||
          contract.reversalThresholdResult === "not_triggered" ||
          contract.reversalThresholdResult === "unclear"
          ? contract.reversalThresholdResult
          : null,
        stopConditionResult: contract.stopConditionResult === "triggered" ||
          contract.stopConditionResult === "not_triggered" ||
          contract.stopConditionResult === "unclear"
          ? contract.stopConditionResult
          : null,
        lessonThemes: Array.isArray(contract.lessonThemes)
          ? [...new Set(contract.lessonThemes.filter(
              (item): item is LessonTheme => LESSON_THEMES.has(item as LessonTheme),
            ))]
          : [],
        reviewedAt: typeof contract.reviewedAt === "string" ? contract.reviewedAt : null,
        source: contract.source ?? "legacy",
      })) as DecisionContract[];
  } catch {
    return [];
  }
}

function write(contracts: DecisionContract[], storage: DecisionContractStorage | null): void {
  if (!storage) return;
  try {
    storage.setItem(DECISION_CONTRACT_KEY, JSON.stringify(contracts.slice(0, MAX_CONTRACTS)));
  } catch {
    // Storage can be blocked or full; Decision Contract persistence is best-effort.
  }
}

export function createDecisionContract(
  input: NewDecisionContract,
  now = new Date(),
): DecisionContract {
  const timestamp = now.toISOString();
  const contract: DecisionContract = {
    ...input,
    actualOutcome: null,
    outcomeAssessment: null,
    whatChanged: null,
    lessonLearned: null,
    assumptionReviews: [],
    reversalThresholdResult: null,
    stopConditionResult: null,
    lessonThemes: [],
    reviewedAt: null,
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  assertValid(contract);
  return contract;
}

export function listDecisionContracts(
  storage: DecisionContractStorage | null = browserStorage(),
): DecisionContract[] {
  return read(storage);
}

export function saveDecisionContract(
  contract: DecisionContract,
  storage: DecisionContractStorage | null = browserStorage(),
  now = new Date(),
): DecisionContract {
  const stored = read(storage);
  const existing = stored.find((item) => item.id === contract.id);
  // Calibration measures time to the first review. Once recorded, later edits must not
  // silently move that baseline forward.
  const next = {
    ...contract,
    reviewedAt: existing?.reviewedAt ?? contract.reviewedAt,
    updatedAt: now.toISOString(),
  };
  assertValid(next);
  write([next, ...stored.filter((item) => item.id !== next.id)], storage);
  return next;
}

export function removeDecisionContract(
  id: string,
  storage: DecisionContractStorage | null = browserStorage(),
): void {
  write(read(storage).filter((contract) => contract.id !== id), storage);
}

export function clearDecisionContracts(
  storage: DecisionContractStorage | null = browserStorage(),
): void {
  try {
    storage?.removeItem(DECISION_CONTRACT_KEY);
  } catch {
    // A blocked storage API should not break the calling experience.
  }
}
