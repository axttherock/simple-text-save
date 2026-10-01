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
  const next = { ...contract, updatedAt: now.toISOString() };
  assertValid(next);
  write([next, ...read(storage).filter((item) => item.id !== next.id)], storage);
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
