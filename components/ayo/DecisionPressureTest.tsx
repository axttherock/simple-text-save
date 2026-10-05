"use client";

import { useState } from "react";
import ToolIcon from "@/components/ToolIcon";

import DecisionContractGenerator from "@/components/ayo/DecisionContractGenerator";
import {
  ChatBubble,
  ChatThread,
  FreeTextComposer,
  StepIndicator,
} from "@/components/shared/DialoguePrimitives";
import {
  analyzePressureTest,
  type PressureTestResult,
} from "@/lib/advisor/guided-tools";
import { AYO_TOOL_ICONS } from "@/lib/tool-icons";

const QUESTIONS = [
  {
    id: "decision",
    prompt: "What decision are you facing?",
    helper: "A hire, loan, purchase, new contract, or anything else you may commit to.",
  },
  {
    id: "already_spent",
    prompt: "What time, money, or effort have you already put into this path?",
  },
  { id: "confidence", prompt: "How sure are you that this will work, and why?" },
  { id: "alternative", prompt: "What is the strongest reason someone might talk you out of it?" },
  { id: "urgency", prompt: "Must this happen now, or does it only feel urgent?" },
] as const;

type Phase = "asking" | "thinking" | "result" | "error";

export default function DecisionPressureTest() {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>("asking");
  const [result, setResult] = useState<PressureTestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const current = QUESTIONS[index];

  const analyze = async (finalAnswers: Record<string, string>) => {
    setPhase("thinking");
    setError(null);
    try {
      setResult(await analyzePressureTest(finalAnswers));
      setPhase("result");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ayo could not complete the pressure-test.");
      setPhase("error");
    }
  };

  const send = async () => {
    const nextAnswers = { ...answers, [current.id]: draft.trim() };
    setAnswers(nextAnswers);
    setDraft("");
    if (index < QUESTIONS.length - 1) setIndex((currentIndex) => currentIndex + 1);
    else await analyze(nextAnswers);
  };

  const restart = () => {
    setIndex(0);
    setDraft("");
    setAnswers({});
    setResult(null);
    setError(null);
    setPhase("asking");
  };

  return (
    <div className="ayam-tool">
      <header className="ayam-tool__header">
        <div className="ayam-tool__icon" aria-hidden="true">
          <ToolIcon src={AYO_TOOL_ICONS.decisionPressureTest} sizes="56px" />
        </div>
        <p className="label">AI-assisted guided tool</p>
        <h1>Pressure-test a decision</h1>
        <p>Five short questions help Ayo look for unsupported confidence, sunk costs, and false urgency.</p>
      </header>

      {phase === "asking" && (
        <>
          <StepIndicator current={index + 1} total={QUESTIONS.length} />
          <ChatThread>
            {QUESTIONS.slice(0, index + 1).map((question) => (
              <div key={question.id}>
                <ChatBubble from="owl">
                  <p>{question.prompt}</p>
                  {"helper" in question && question.helper && (
                    <p className="ayam-bubble__helper">{question.helper}</p>
                  )}
                </ChatBubble>
                {answers[question.id] && (
                  <ChatBubble from="user"><p>{answers[question.id]}</p></ChatBubble>
                )}
              </div>
            ))}
          </ChatThread>
          <FreeTextComposer
            value={draft}
            onChange={setDraft}
            onSend={() => void send()}
            placeholder="Type your answer…"
          />
        </>
      )}

      {phase === "thinking" && (
        <div className="ayam-card ayam-card--thinking" aria-live="polite">
          <p className="ayam-tool__eyebrow">Ayo is thinking</p>
          <p>Checking the reasoning for pressure points and blind spots…</p>
        </div>
      )}

      {phase === "error" && (
        <div className="ayam-card note note-clay" role="alert">
          <p>{error}</p>
          <button type="button" className="ayam-tool__restart" onClick={() => void analyze(answers)}>
            Try again
          </button>
        </div>
      )}

      {phase === "result" && result && (
        <div className="ayam-card" aria-live="polite">
          <p className="ayam-tool__eyebrow">Ayo&apos;s read</p>
          <h2>{result.summary}</h2>
          {result.flags.length === 0 ? (
            <div className="ayam-result ayam-result--good">
              Ayo did not find a clearly supported reasoning trap in these answers.
            </div>
          ) : (
            result.flags.map((flag, flagIndex) => (
              <div key={`${flag.bias}-${flagIndex}`} className="ayam-flag">
                <span className="ayam-flag__label">{flag.bias}</span>
                <p>{flag.reflection}</p>
              </div>
            ))
          )}
          <p className="ayam-tool__note">This is a second opinion, not a verdict. You still make the call.</p>
          <DecisionContractGenerator
            context={JSON.stringify({
              source: "Ayo Decision Pressure-Test",
              answers,
              result,
            })}
            sourceLabel="Pressure-Test"
            source="pressure_test"
          />
          <button type="button" className="ayam-tool__restart" onClick={restart}>
            Pressure-test another decision
          </button>
        </div>
      )}
    </div>
  );
}
