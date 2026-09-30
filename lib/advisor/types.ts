import { BusinessProfile } from "@/lib/types";

export type AyoConversationRole = "user" | "assistant";

export interface AyoConversationMessage {
  role: AyoConversationRole;
  content: string;
}

export type AyoStage = "CLARIFYING" | "DIAGNOSING" | "ADVISING" | "PLANNING";
export type AyoNumberKind = "FACT" | "CALCULATION" | "EXAMPLE" | "ASSUMPTION";

export interface AyoNumber {
  label: string;
  value: string;
  explanation: string;
  kind: AyoNumberKind;
}

export interface AyoChartItem {
  label: string;
  value: number;
}

export interface AyoChart {
  title: string;
  unit: string;
  note: string;
  items: AyoChartItem[];
}

export interface AyoSource {
  id: string;
  title: string;
  url: string;
  organization?: string;
  publicationDate?: string;
  reliability?: "HIGH" | "MODERATE" | "LOW" | "UNKNOWN";
}

export interface AyoAdvice {
  reply: string;
  stage: AyoStage;
  decision: string | null;
  assumptions: string[];
  numbers: AyoNumber[];
  chart: AyoChart | null;
  nextQuestion: string | null;
  confidence: "HIGH" | "MODERATE" | "LOW" | "INSUFFICIENT";
  sources: AyoSource[];
  usedLiveResearch: boolean;
}

export interface AyoChatRequest {
  messages: AyoConversationMessage[];
  profile?: BusinessProfile;
  /** Guided Ayo tools use the model but do not need live-source searches. */
  skipResearch?: boolean;
  mode?: "advice";
}

export interface AyoDecisionContractRequest {
  mode: "decision-contract";
  /** Completed session summary sent only when the user chooses to generate a contract. */
  context: string;
}

export type AyoRequest = AyoChatRequest | AyoDecisionContractRequest;
