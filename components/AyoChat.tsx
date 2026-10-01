"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import AyoChart from "@/components/AyoChart";
import DecisionContractGenerator from "@/components/ayo/DecisionContractGenerator";
import { requestAyoAdvice } from "@/lib/advisor/client";
import {
  AyoAdvice,
  AyoConversationMessage,
  AyoNumberKind,
} from "@/lib/advisor/types";
import { getStoredProfile } from "@/lib/profile";

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  advice?: AyoAdvice;
}

const OPENING_MESSAGE =
  "Tell me about the business decision you are facing. You do not need to make it sound polished. Start with what changed, what worries you, or the choice you are stuck on.";

const STARTERS = [
  "My sales are growing, but cash keeps getting tighter. What should I examine first?",
  "Should my business enter Germany or France next?",
  "Can I raise prices without damaging profit?",
  "Should I hire another person or automate the work?",
];

const NUMBER_LABELS: Record<AyoNumberKind, string> = {
  FACT: "Fact",
  CALCULATION: "Calculation",
  EXAMPLE: "Example",
  ASSUMPTION: "Assumption",
};

function apiHistory(messages: DisplayMessage[]): AyoConversationMessage[] {
  return messages
    .filter((message) => message.id !== "opening")
    .slice(-11)
    .map((message) => ({ role: message.role, content: message.content }));
}

function sourceMarkers(text: string): React.ReactNode[] {
  return text.split(/(\[S\d+\])/g).map((part, index) => {
    if (/^\[S\d+\]$/.test(part)) {
      return (
        <span className="source-marker" key={`${part}-${index}`}>
          {part}
        </span>
      );
    }
    return part;
  });
}

function decisionContractContext(messages: DisplayMessage[], throughIndex: number): string {
  const relevant = messages
    .slice(0, throughIndex + 1)
    .filter((message) => message.id !== "opening")
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content,
      advice: message.advice
        ? {
            decision: message.advice.decision,
            assumptions: message.advice.assumptions,
            numbers: message.advice.numbers,
            confidence: message.advice.confidence,
            sources: message.advice.sources,
          }
        : undefined,
    }));
  return JSON.stringify({ source: "Meet Ayo advisory session", conversation: relevant });
}

export default function AyoChat() {
  const [messages, setMessages] = useState<DisplayMessage[]>([
    { id: "opening", role: "assistant", content: OPENING_MESSAGE },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function askAyo(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || loading) return;

    const userMessage: DisplayMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setDraft("");
    setError(null);
    setLoading(true);

    try {
      const advice = await requestAyoAdvice({
        messages: apiHistory(nextMessages),
        profile: getStoredProfile() ?? undefined,
      });
      const conversationText = [advice.reply, advice.nextQuestion]
        .filter(Boolean)
        .join("\n\n");
      setMessages((current) => [
        ...current,
        {
          id: `ayo-${Date.now()}`,
          role: "assistant",
          content: conversationText,
          advice,
        },
      ]);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The connection was interrupted. Your message is still visible above; please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function chooseStarter(starter: string) {
    setDraft(starter);
    document.getElementById("ayo-message")?.focus();
  }

  return (
    <div className="ayo-room">
      <section className="ayo-thread" aria-live="polite">
        {messages.map((message, messageIndex) => (
          <article className={`ayo-message ayo-message-${message.role}`} key={message.id}>
            {message.role === "assistant" && (
              <div className="ayo-message-avatar" aria-hidden="true">
                <Image src="/images/owl-mascot.png" alt="" width={42} height={42} />
              </div>
            )}
            <div className="ayo-message-body">
              {message.advice && (
                <div className="ayo-message-meta">
                  <span className="label">{message.advice.stage.toLowerCase()}</span>
                  <span className={`confidence confidence-${message.advice.confidence.toLowerCase()}`}>
                    {message.advice.confidence.toLowerCase()} confidence
                  </span>
                </div>
              )}

              {message.content.split("\n\n").map((paragraph, index) => (
                <p key={`${message.id}-${index}`}>{sourceMarkers(paragraph)}</p>
              ))}

              {message.advice?.decision && (
                <div className="ayo-decision">
                  <span className="label">Ayo&apos;s current view</span>
                  <strong>{message.advice.decision}</strong>
                </div>
              )}

              {message.advice && message.advice.numbers.length > 0 && (
                <div className="ayo-numbers">
                  {message.advice.numbers.map((number, index) => (
                    <div className="ayo-number" key={`${number.label}-${index}`}>
                      <span className={`badge badge-${number.kind.toLowerCase()}`}>
                        {NUMBER_LABELS[number.kind]}
                      </span>
                      <strong>{number.value}</strong>
                      <span>{number.label}</span>
                      <p>{number.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {message.advice?.chart && <AyoChart chart={message.advice.chart} />}

              {message.advice && message.advice.assumptions.length > 0 && (
                <details className="ayo-details">
                  <summary>Assumptions Ayo is using</summary>
                  <ul>
                    {message.advice.assumptions.map((assumption) => (
                      <li key={assumption}>{assumption}</li>
                    ))}
                  </ul>
                </details>
              )}

              {message.advice && message.advice.sources.length > 0 && (
                <details className="ayo-details">
                  <summary>Live sources used</summary>
                  <ol>
                    {message.advice.sources.map((source) => (
                      <li key={source.id}>
                        <a href={source.url} target="_blank" rel="noreferrer">
                          [{source.id}] {source.title}
                        </a>
                        {source.organization && <span> - {source.organization}</span>}
                      </li>
                    ))}
                  </ol>
                </details>
              )}

              {message.advice?.decision &&
                (message.advice.stage === "ADVISING" || message.advice.stage === "PLANNING") && (
                  <DecisionContractGenerator
                    context={decisionContractContext(messages, messageIndex)}
                    sourceLabel="Ayo session"
                    source="ayo_session"
                  />
                )}
            </div>
          </article>
        ))}

        {loading && (
          <div className="ayo-thinking">
            <span className="breathing" aria-label="Ayo is thinking">
              <span />
              <span />
              <span />
            </span>
            <p className="fine">Ayo is separating the signal from the noise…</p>
          </div>
        )}
      </section>

      {messages.length === 1 && (
        <div className="ayo-starters" aria-label="Example questions">
          {STARTERS.map((starter) => (
            <button type="button" className="ayo-starter" onClick={() => chooseStarter(starter)} key={starter}>
              {starter}
            </button>
          ))}
        </div>
      )}

      {error && <div className="note note-clay" role="alert">{error}</div>}

      <form
        className={`ayo-composer ${messages.length > 2 ? "ayo-composer-sticky" : ""}`}
        onSubmit={askAyo}
      >
        <label className="label" htmlFor="ayo-message">
          Talk to Ayo
        </label>
        <textarea
          id="ayo-message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Describe the decision, the numbers you know, and what feels uncertain…"
          rows={3}
          maxLength={4_000}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="row-between">
          <span className="fine">Enter to send · Shift+Enter for a new line</span>
          <button className="btn btn-primary btn-inline" type="submit" disabled={!draft.trim() || loading}>
            {loading ? "Thinking…" : "Ask Ayo"}
          </button>
        </div>
      </form>
    </div>
  );
}
