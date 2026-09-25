"use client";

// ============================================================
// AYAM — Main page (Phase 3 visual layer over Phase 2 logic)
// Skippable Profile Onboarding (localStorage) -> One-Decision Output
// Includes Usage Tracking & Paywall scaffolding.
// ============================================================

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AnalyzeError, DecisionOutput, BusinessProfile } from "@/lib/types";
import AnalysisResultView from "@/components/AnalysisResult";
import ProfileModal from "@/components/ProfileModal";
import ProfilePill from "@/components/ProfilePill";
import PaywallModal from "@/components/PaywallModal";
import Disclaimer from "@/components/Disclaimer";
import Guide from "@/components/Guide";
import {
  GuideContext,
  contextForConfidence,
  isGuideHidden,
  setGuideHidden,
} from "@/lib/guide";
import {
  getStoredProfile,
  saveStoredProfile,
  hasSkippedOnboarding,
  markOnboardingSkipped,
  clearProfile,
} from "@/lib/profile";
import { hasReachedLimit, incrementQueriesUsed, getQueriesUsed, FREE_TIER_LIMIT } from "@/lib/usage";
import DecisionJournal from "@/components/DecisionJournal";
import FeedbackRow from "@/components/FeedbackRow";
import WelcomeScreen from "@/components/WelcomeScreen";
import {
  ActionTaken,
  Feedback,
  JournalEntry,
  Outcome,
  clearJournal,
  dueFollowUps,
  listEntries,
  recordDecision,
  setFeedback,
  setOutcome,
  snoozeFollowUp,
} from "@/lib/journal";

export default function HomePage() {
  const [question, setQuestion] = useState("");
  const [decision, setDecision] = useState<DecisionOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Profile & Usage state
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [queriesUsed, setQueriesUsed] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [guideHidden, setGuideHiddenState] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const dismissWelcome = useCallback(() => {
    setShowWelcome(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("ayam_splash_seen", "true");
    }
  }, []);

  // Phase 5 — journal / learning loop
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);

  useEffect(() => {
    // Client-only persisted values are intentionally hydrated after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
    const seen = typeof window !== "undefined" && sessionStorage.getItem("ayam_splash_seen");
    if (!seen) {
      setShowWelcome(true);
    }
    setQueriesUsed(getQueriesUsed());
    setGuideHiddenState(isGuideHidden());
    setJournal(listEntries());
    const saved = getStoredProfile();
    if (saved) {
      setProfile(saved);
      setIsReturning(true);
    } else if (!hasSkippedOnboarding()) {
      setShowProfileModal(true);
    } else {
      setIsReturning(true);
    }

  }, []);

  useEffect(() => {
    if (!showWelcome) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showWelcome]);

  const handleHideGuide = () => {
    setGuideHidden(true);
    setGuideHiddenState(true);
  };

  const handleSaveProfile = (newProfile: BusinessProfile) => {
    setProfile(newProfile);
    saveStoredProfile(newProfile);
    setShowProfileModal(false);
  };

  const handleSkipProfile = () => {
    markOnboardingSkipped();
    setShowProfileModal(false);
  };

  const handleClearProfile = () => {
    clearProfile();
    setProfile(null);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    if (hasReachedLimit()) {
      setShowPaywallModal(true);
      return;
    }

    setLoading(true);
    setDecision(null);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), profile: profile || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError((data as AnalyzeError).error ?? "Something went wrong.");
      } else {
        const result = data as DecisionOutput;
        setDecision(result);
        const entry = recordDecision(result);
        setCurrentEntryId(entry.id);
        setJournal(listEntries());
        const newUsage = incrementQueriesUsed();
        setQueriesUsed(newUsage);
      }
    } catch {
      setError("Network error — could not reach the analysis server.");
    } finally {
      setLoading(false);
    }
  }

  const handleFeedback = (feedback: Feedback) => {
    if (!currentEntryId) return;
    setJournal(setFeedback(currentEntryId, feedback));
  };

  const handleRecordOutcome = (
    id: string,
    action: ActionTaken,
    result?: Outcome,
    note?: string,
  ) => {
    setJournal(setOutcome(id, { action, result, note }));
  };

  const handleSnooze = (id: string) => setJournal(snoozeFollowUp(id));

  const handleClearJournal = () => {
    clearJournal();
    setJournal([]);
    setCurrentEntryId(null);
  };

  // Prevent hydration mismatch for modal
  if (!isClient) return null;

  const atLimit = queriesUsed >= FREE_TIER_LIMIT;

  const pendingFollowUps = dueFollowUps(journal);
  const currentEntry = journal.find((e) => e.id === currentEntryId);

  let guideContext: GuideContext;
  if (loading) {
    guideContext = "thinking";
  } else if (error) {
    guideContext = "error";
  } else if (decision) {
    guideContext = decision.fullResult.isMock
      ? "mock"
      : contextForConfidence(decision.fullResult.confidence, decision.fullResult.lowDataFlag);
  } else if (atLimit) {
    guideContext = "limit";
  } else if (pendingFollowUps.length > 0) {
    guideContext = "followup";
  } else {
    guideContext = isReturning ? "returning" : "welcome";
  }

  return (
    <main className="shell">
      {showWelcome && <WelcomeScreen onDismiss={dismissWelcome} />}

      {!showWelcome && showProfileModal && (
        <ProfileModal
          initialProfile={profile}
          onSave={handleSaveProfile}
          onSkip={handleSkipProfile}
        />
      )}

      {showPaywallModal && <PaywallModal onDismiss={() => setShowPaywallModal(false)} />}

      {/* Header */}
      <header className="row-between enter" style={{ marginBottom: "2rem" }}>
        <div>
          <h1 className="wordmark">Ayam</h1>
          <p className="tagline">A calm second opinion for business decisions.</p>
        </div>

        <div className="header-actions">
          <Link className="btn btn-ghost btn-inline" href="/meet-ayi">
            Meet Ayi
          </Link>
          <Link className="btn btn-ghost btn-inline" href="/meet-ayo">
            Meet Ayo
          </Link>
          <span className={atLimit ? "pill pill-warn" : "pill"} style={{ fontFamily: "var(--font-mono)" }}>
            {queriesUsed} / {FREE_TIER_LIMIT} free questions
          </span>
        </div>
      </header>

      {profile && (
        <ProfilePill
          profile={profile}
          onEdit={() => setShowProfileModal(true)}
          onClear={handleClearProfile}
        />
      )}

      {!profile && !showProfileModal && (
        <div style={{ marginBottom: "1.25rem" }}>
          <button type="button" className="btn-link" onClick={() => setShowProfileModal(true)}>
            + Add business context
          </button>
        </div>
      )}

      {/* Guide character */}
      {!guideHidden && (
        <Guide
          key={guideContext}
          context={guideContext}
          onHide={guideContext === "welcome" || guideContext === "returning" ? handleHideGuide : undefined}
        />
      )}

      {/* Question form */}
      <form onSubmit={handleSubmit} className="card enter-delayed stack-sm">
        <label className="label" htmlFor="question">
          Ask a business question
        </label>
        <textarea
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What is the current inflation rate in India? · What is the market size for electric vehicles in Southeast Asia?"
          rows={4}
        />
        <div className="row" style={{ flexWrap: "wrap", justifyContent: "space-between" }}>
          <button
            type="submit"
            className="btn btn-primary btn-inline"
            disabled={loading || atLimit || !question.trim()}
          >
            {loading ? "Thinking…" : "Analyse"}
          </button>
          <span className="mono-fine">Evidence-tagged · Source-cited · No fabrication</span>
        </div>
      </form>

      {/* Error state */}
      {error && (
        <div className="note note-clay enter" style={{ marginTop: "1.5rem" }}>
          {error}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div
          className="enter"
          style={{
            textAlign: "center",
            padding: "3rem 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.9rem",
          }}
        >
          <span className="breathing" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <p className="fine">Reading public sources and weighing the evidence…</p>
        </div>
      )}

      {/* Follow-up nudge */}
      {!loading && pendingFollowUps.length > 0 && (
        <div className="followup-banner enter">
          <p>
            {pendingFollowUps.length === 1
              ? "One earlier decision is waiting on you: how did it turn out?"
              : `${pendingFollowUps.length} earlier decisions are waiting on you: how did they turn out?`}
          </p>
          <span className="mono-fine">Open your journal below</span>
        </div>
      )}

      {/* Result */}
      {decision && !loading && (
        <>
          <AnalysisResultView decision={decision} />
          <FeedbackRow value={currentEntry?.feedback} onChange={handleFeedback} />
        </>
      )}

      {/* Empty state */}
      {!decision && !error && !loading && (
        <div style={{ textAlign: "center", padding: "3rem 0.5rem" }} className="stack-xs">
          <p className="display" style={{ color: "var(--ink-soft)" }}>
            One question. One clear recommendation.
          </p>
          <p className="fine">
            Every number comes labelled with where it came from — and Ayam says &ldquo;I don&rsquo;t know&rdquo;
            when the data isn&rsquo;t there.
          </p>
        </div>
      )}

      {!decision && <Disclaimer />}

      <DecisionJournal
        entries={journal}
        onRecordOutcome={handleRecordOutcome}
        onSnooze={handleSnooze}
        onClear={handleClearJournal}
      />
    </main>
  );
}
