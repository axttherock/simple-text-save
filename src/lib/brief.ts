export type DecisionKind = "analysis" | "ai" | "pilot" | "contract";

export const KINDS: { id: DecisionKind; label: string; line: string }[] = [
  {
    id: "analysis",
    label: "Data analysis",
    line: "A business question turned into a labeled dataset. Not a slide of guesses.",
  },
  {
    id: "ai",
    label: "AI intelligence",
    line: "Interpretation is slow by hand. The model drafts it in seconds. A person approves what you see.",
  },
  {
    id: "pilot",
    label: "Small test with a stop rule",
    line: "One test, a written stop condition, then scale, change, or stop.",
  },
  {
    id: "contract",
    label: "Decision Contract",
    line: "One go-or-stop question, the numbers that decide it, and a signed answer with change-course points.",
  },
];

const GATES: Record<DecisionKind, { unknowns: string[]; gate: string }> = {
  analysis: {
    unknowns: [
      "Which fields are actually in the data, and which are missing.",
      "Whether the pattern holds outside the sample you already trust.",
      "What a wrong cut would cost before anyone acts on it.",
    ],
    gate: "A labeled cut of the data first. No recommendation until verified, estimate, assumption, and unknown are separated.",
  },
  ai: {
    unknowns: [
      "Where the model is drafting, and where a person must still decide.",
      "What the model has not seen: your margins, your capacity, your exceptions.",
      "How a bad draft would be caught before it reaches a customer.",
    ],
    gate: "One workflow, on your real question, with a human approval step. If it cannot show its work, it does not ship.",
  },
  pilot: {
    unknowns: [
      "The baseline: what the numbers do today, before any new tool.",
      "What “good” means, written down before the test starts.",
      "The stop condition, so a weak result ends the bet.",
    ],
    gate: "Measure the baseline. Run one small test. Scale, change, or stop. No second bet in the same window.",
  },
  contract: {
    unknowns: [
      "The one decision, stated as a go-or-stop question.",
      "What a “go” must clear, written down before the numbers come in.",
      "Which figures are Verified, which are Estimates, and which stay Unknown.",
    ],
    gate: "Frame the decision, label every figure, find the number that decides it. A person signs the go, wait, or stop.",
  },
};

export type BriefInput = {
  name: string;
  email: string;
  company: string;
  region: string;
  decision: string;
  kind: DecisionKind;
  decisionSize?: string;
  revenue?: string;
};

export function kindLabel(kind: DecisionKind) {
  return KINDS.find((item) => item.id === kind)?.label ?? "Decision";
}

export function isKind(value: unknown): value is DecisionKind {
  return value === "analysis" || value === "ai" || value === "pilot" || value === "contract";
}

export function buildBrief(input: BriefInput) {
  const frame = GATES[input.kind];
  const who = [input.name.trim(), input.company.trim(), input.region.trim()]
    .filter(Boolean)
    .join(" · ");
  const decision = input.decision.trim() || "The decision has not been written yet.";
  const lines = [
    "AYAM STRATEGIES",
    "Analysis brief  ·  draft",
    "",
    who ? `For: ${who}` : "For: not named yet",
    input.email.trim() ? `Reply: ${input.email.trim()}` : "Reply: not given",
    `Work: ${kindLabel(input.kind)}`,
    `Size of the decision: ${input.decisionSize || "not given"}`,
    `Company yearly revenue: ${input.revenue || "not given"}`,
    "",
    "Decision",
    decision,
    "",
    "What the analysis would not claim yet",
    ...frame.unknowns.map((item) => `– ${item}`),
    "",
    "First gate",
    frame.gate,
    "",
    "AI-crafted with a person's artistic approach. A person approves anything a client sees.",
  ];
  return lines.join("\n");
}
