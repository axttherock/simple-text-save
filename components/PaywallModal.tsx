"use client";

// ============================================================
// AYAM — Paywall Modal (Phase 2 logic, Phase 3 styling)
// Scaffolds the transition to a paid tier.
// ============================================================

import { FREE_TIER_LIMIT } from "@/lib/usage";
import { useState } from "react";
import Guide from "@/components/Guide";

interface Props {
  onDismiss: () => void;
}

export default function PaywallModal({ onDismiss }: Props) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubscribe = () => {
    setLoading(true);
    // Mock the checkout process for Phase 2
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        onDismiss(); // Dismiss the modal entirely so they can continue testing
      }, 1500);
    }, 1500);
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
      <div className="sheet sheet-sm stack">
        <div className="stack-xs">
          <p className="label">Free questions used</p>
          <h2 id="paywall-title" className="display">
            Keep going with Ayam Pro
          </h2>
          <p className="body">
            You&rsquo;ve used your {FREE_TIER_LIMIT} free questions. Pro removes the limit and keeps
            every answer sourced.
          </p>
        </div>

        <Guide context="limit" compact />

        <div className="card-quiet stack-sm">
          <p style={{ margin: 0 }}>
            <span className="display" style={{ fontSize: "1.6rem" }}>
              $49
            </span>
            <span className="fine"> / month</span>
          </p>
          <ul className="stack-xs" style={{ margin: 0, paddingLeft: "1.1rem" }}>
            <li className="fine">Unlimited evidence-tagged questions</li>
            <li className="fine">Live macroeconomic data (FRED, World Bank)</li>
            <li className="fine">Priority processing</li>
          </ul>
        </div>

        {success ? (
          <div className="note note-sage">Thank you — processing mock subscription…</div>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={handleSubscribe}
            disabled={loading}
          >
            {loading ? "Opening checkout…" : "Subscribe"}
          </button>
        )}

        <div style={{ textAlign: "center" }}>
          <button type="button" className="btn-quiet" onClick={onDismiss}>
            Maybe later (dismiss mock paywall)
          </button>
        </div>
      </div>
    </div>
  );
}
