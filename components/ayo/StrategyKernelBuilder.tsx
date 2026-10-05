"use client";

import { useState } from "react";
import ToolIcon from "@/components/ToolIcon";

import {
  ChatBubble,
  ChatThread,
  FreeTextComposer,
  StepIndicator,
} from "@/components/shared/DialoguePrimitives";
import {
  buildKernelSummary,
  type KernelSummary,
} from "@/lib/advisor/guided-tools";
import { AYO_TOOL_ICONS } from "@/lib/tool-icons";

const STEPS = [
  {
    title: "Diagnosis",
    questions: [
      {
        id: "symptom",
        prompt: "What problem are you noticing?",
        helper: "Describe what is actually happening—sales, cash, staffing, or something else.",
      },
      { id: "when_started", prompt: "When did this start, or what changed just before it did?" },
      {
        id: "root_guess",
        prompt: "If you had to guess the real cause—not just the symptom—what would it be?",
      },
    ],
  },
  {
    title: "Guiding policy",
    questions: [
      {
        id: "approach",
        prompt: "Given that cause, what is one clear approach to address it?",
        helper: "One direction, not a to-do list yet.",
      },
      { id: "not_doing", prompt: "What will you deliberately not do, to stay focused?" },
    ],
  },
  {
    title: "Actions",
    questions: [
      { id: "action_1", prompt: "What is the first concrete action you could start this week?" },
      { id: "action_2", prompt: "What is the second concrete action?" },
      { id: "action_3", prompt: "A third concrete action, if one is genuinely needed (optional)." },
    ],
  },
] as const;

type Phase = "asking" | "thinking" | "result" | "error";

export default function StrategyKernelBuilder() {
  const [stepIndex, setStepIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<KernelSummary | null>(null);
  const [phase, setPhase] = useState<Phase>("asking");
  const [error, setError] = useState<string | null>(null);

  const step = STEPS[stepIndex];
  const question = step.questions[questionIndex];
  const lastQuestion = questionIndex === step.questions.length - 1;
  const lastStep = stepIndex === STEPS.length - 1;

  const synthesize = async (finalAnswers: Record<string, string>) => {
    setPhase("thinking");
    setError(null);
    try {
      setSummary(await buildKernelSummary(finalAnswers));
      setPhase("result");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ayo could not complete the kernel.");
      setPhase("error");
    }
  };

  const advance = async (value: string) => {
    const nextAnswers = value ? { ...answers, [question.id]: value } : answers;
    setAnswers(nextAnswers);
    setDraft("");
    if (!lastQuestion) {
      setQuestionIndex((current) => current + 1);
    } else if (!lastStep) {
      setStepIndex((current) => current + 1);
      setQuestionIndex(0);
    } else {
      await synthesize(nextAnswers);
    }
  };

  const restart = () => {
    setStepIndex(0);
    setQuestionIndex(0);
    setDraft("");
    setAnswers({});
    setSummary(null);
    setError(null);
    setPhase("asking");
  };

  return (
    <div className="ayam-tool">
      <header className="ayam-tool__header">
        <div className="ayam-tool__icon" aria-hidden="true">
          <ToolIcon src={AYO_TOOL_ICONS.strategyKernel} sizes="56px" />
        </div>
        <p className="label">AI-assisted guided tool</p>
        <h1>Build a strategy kernel</h1>
        <p>Turn a messy problem into a diagnosis, one guiding policy, and coherent actions.</p>
      </header>

      {phase === "asking" && (
        <>
          <StepIndicator
            current={stepIndex + 1}
            total={STEPS.length}
            labels={STEPS.map((item) => item.title)}
          />
          <ChatThread>
            {STEPS.slice(0, stepIndex + 1).flatMap((currentStep, currentStepIndex) =>
              currentStep.questions
                .slice(0, currentStepIndex === stepIndex ? questionIndex + 1 : undefined)
                .map((currentQuestion) => (
                  <div key={currentQuestion.id}>
                    <ChatBubble from="owl">
                      <p>{currentQuestion.prompt}</p>
                      {"helper" in currentQuestion && currentQuestion.helper && (
                        <p className="ayam-bubble__helper">{currentQuestion.helper}</p>
                      )}
                    </ChatBubble>
                    {answers[currentQuestion.id] && (
                      <ChatBubble from="user"><p>{answers[currentQuestion.id]}</p></ChatBubble>
                    )}
                  </div>
                )),
            )}
          </ChatThread>
          <FreeTextComposer
            value={draft}
            onChange={setDraft}
            onSend={() => void advance(draft.trim())}
            placeholder="Type your answer…"
          />
          {question.id === "action_3" && (
            <button type="button" className="ayam-tool__skip" onClick={() => void advance("")}>
              Skip this optional action
            </button>
          )}
        </>
      )}

      {phase === "thinking" && (
        <div className="ayam-card ayam-card--thinking" aria-live="polite">
          <p className="ayam-tool__eyebrow">Ayo is thinking</p>
          <p>Tightening this into a diagnosis, policy, and connected actions…</p>
        </div>
      )}

      {phase === "error" && (
        <div className="ayam-card note note-clay" role="alert">
          <p>{error}</p>
          <button type="button" className="ayam-tool__restart" onClick={() => void synthesize(answers)}>
            Try again
          </button>
        </div>
      )}

      {phase === "result" && summary && (
        <div className="ayam-card" aria-live="polite">
          <p className="ayam-tool__eyebrow">Your strategy kernel</p>
          {summary.challenge && (
            <div className="ayam-flag">
              <span className="ayam-flag__label">Ayo&apos;s pushback</span>
              <p>{summary.challenge}</p>
            </div>
          )}
          <div className="ayam-kernel-block"><h2>Diagnosis</h2><p>{summary.diagnosis}</p></div>
          <div className="ayam-kernel-block"><h2>Guiding policy</h2><p>{summary.policy}</p></div>
          <div className="ayam-kernel-block">
            <h2>Coherent actions</h2>
            <ol>{summary.actions.map((action) => <li key={action}>{action}</li>)}</ol>
          </div>
          <button type="button" className="ayam-tool__restart" onClick={restart}>
            Start a new kernel
          </button>
        </div>
      )}
    </div>
  );
}
