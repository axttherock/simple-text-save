import type { DecisionContract } from "@/lib/decision-contract";
import { decisionReviewStatus, type DecisionReviewStatus } from "@/lib/decision-review";
import type { JournalEntry } from "@/lib/journal";

export type TimelineStatus = DecisionReviewStatus | "journal_due" | "journal_open" | "journal_recorded";

interface TimelineBase {
  key: string;
  id: string;
  createdAt: string;
  reviewAt: string;
  status: TimelineStatus;
  title: string;
  summary: string;
}

export interface JournalTimelineItem extends TimelineBase {
  kind: "journal";
  confidence: JournalEntry["confidence"];
  feedback: JournalEntry["feedback"];
  outcome: JournalEntry["outcome"];
}

export interface ContractTimelineItem extends TimelineBase {
  kind: "contract";
  source: DecisionContract["source"];
  reversibilityScore: number;
  outcomeAssessment: DecisionContract["outcomeAssessment"];
}

export type DecisionTimelineItem = JournalTimelineItem | ContractTimelineItem;

function journalStatus(entry: JournalEntry, now: Date): TimelineStatus {
  if (entry.outcome) return "journal_recorded";
  return new Date(entry.followUpAt).getTime() <= now.getTime() ? "journal_due" : "journal_open";
}

const STATUS_ORDER: Record<TimelineStatus, number> = {
  overdue: 0,
  due_today: 1,
  journal_due: 2,
  due_soon: 3,
  upcoming: 4,
  journal_open: 5,
  reviewed: 6,
  journal_recorded: 7,
};

export function buildDecisionTimeline(
  journal: JournalEntry[],
  contracts: DecisionContract[],
  now = new Date(),
): DecisionTimelineItem[] {
  const journalItems: JournalTimelineItem[] = journal.map((entry) => ({
    key: `journal:${entry.id}`,
    id: entry.id,
    kind: "journal",
    createdAt: entry.createdAt,
    reviewAt: entry.followUpAt,
    status: journalStatus(entry, now),
    title: entry.question,
    summary: entry.recommendation,
    confidence: entry.confidence,
    feedback: entry.feedback,
    outcome: entry.outcome,
  }));
  const contractItems: ContractTimelineItem[] = contracts.map((contract) => ({
    key: `contract:${contract.id}`,
    id: contract.id,
    kind: "contract",
    createdAt: contract.createdAt,
    reviewAt: `${contract.reviewDate}T00:00:00.000Z`,
    status: decisionReviewStatus(contract, now),
    title: contract.recommendedAction,
    summary: contract.expectedOutcome,
    source: contract.source,
    reversibilityScore: contract.reversibilityScore,
    outcomeAssessment: contract.outcomeAssessment,
  }));

  return [...journalItems, ...contractItems].sort((left, right) => {
    const statusDifference = STATUS_ORDER[left.status] - STATUS_ORDER[right.status];
    if (statusDifference !== 0) return statusDifference;
    if (STATUS_ORDER[left.status] <= STATUS_ORDER.journal_open) {
      return new Date(left.reviewAt).getTime() - new Date(right.reviewAt).getTime();
    }
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}
