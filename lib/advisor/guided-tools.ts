import type { AyoAdvice } from "@/lib/advisor/types";
import { requestAyoAdvice } from "@/lib/advisor/client";
import { getStoredProfile } from "@/lib/profile";

export interface KernelSummary {
  diagnosis: string;
  policy: string;
  actions: string[];
  challenge?: string;
}

export interface PressureFlag {
  bias: string;
  reflection: string;
}

export interface PressureTestResult {
  flags: PressureFlag[];
  summary: string;
}

function clipped(value: string | undefined, maxLength = 320): string {
  const text = value?.trim();
  if (!text) return "(not answered)";
  return text.slice(0, maxLength);
}

async function askGuidedAyo(prompt: string): Promise<AyoAdvice> {
  return requestAyoAdvice({
    messages: [{ role: "user", content: prompt }],
    profile: getStoredProfile() ?? undefined,
    skipResearch: true,
  });
}

export async function buildKernelSummary(
  answers: Record<string, string>,
): Promise<KernelSummary> {
  const providedActions = [answers.action_1, answers.action_2, answers.action_3]
    .map((answer) => answer?.trim())
    .filter((answer): answer is string => Boolean(answer));

  const advice = await askGuidedAyo(`You are completing AYAM's Strategy Kernel guided tool.
Use the structured response fields in this exact way:
- reply: a sharp, plain-language diagnosis only
- decision: one concise guiding policy
- assumptions: 2–3 coherent actions, each as a complete sentence
- nextQuestion: optional pushback if the owner's root cause looks like a symptom; otherwise null
Do not ask for more information. Work only from these answers:
Symptom: ${clipped(answers.symptom)}
When it started or what changed: ${clipped(answers.when_started)}
Owner's root-cause guess: ${clipped(answers.root_guess)}
Proposed approach: ${clipped(answers.approach)}
What they will deliberately not do: ${clipped(answers.not_doing)}
Proposed actions: ${providedActions.map((action) => clipped(action)).join(" | ") || "(none)"}`);

  return {
    diagnosis: advice.reply,
    policy: advice.decision ?? clipped(answers.approach),
    actions:
      advice.assumptions.length > 0
        ? advice.assumptions.slice(0, 3)
        : providedActions,
    challenge: advice.nextQuestion ?? undefined,
  };
}

function pressureFlag(text: string): PressureFlag {
  const separator = text.indexOf(":");
  if (separator > 0 && separator < 80) {
    return {
      bias: text.slice(0, separator).trim(),
      reflection: text.slice(separator + 1).trim(),
    };
  }
  return { bias: "Assumption to test", reflection: text };
}

export async function analyzePressureTest(
  answers: Record<string, string>,
): Promise<PressureTestResult> {
  const advice = await askGuidedAyo(`You are completing AYAM's Decision Pressure-Test.
Use the structured response fields in this exact way:
- reply: one warm, direct sentence summarizing the reasoning quality
- assumptions: only genuinely supported reasoning traps, formatted "Bias name: specific reflection and one checking question"
- decision: null
- nextQuestion: null
Do not force a trap when the answers do not support one. Do not ask for more information.
Decision: ${clipped(answers.decision)}
Already invested: ${clipped(answers.already_spent)}
Confidence and why: ${clipped(answers.confidence)}
Strongest counterargument: ${clipped(answers.alternative)}
Actual urgency versus felt urgency: ${clipped(answers.urgency)}`);

  return {
    summary: advice.reply,
    flags: advice.assumptions.map(pressureFlag),
  };
}
