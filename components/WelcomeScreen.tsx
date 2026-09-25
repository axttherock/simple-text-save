"use client";

import { useEffect, useState, useRef, useCallback } from "react";

import OwlMascot from "@/components/OwlMascot";

interface Props {
  onDismiss: () => void;
}

export default function WelcomeScreen({ onDismiss }: Props) {
  const [fading, setFading] = useState(false);
  const dismissedRef = useRef(false);

  const triggerDismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setFading(true);
    setTimeout(() => {
      onDismiss();
    }, 500); // 500ms smooth fade transition
  }, [onDismiss]);

  useEffect(() => {
    // 2-second auto-transition based on UX research consensus
    const timer = setTimeout(() => {
      triggerDismiss();
    }, 2000);

    const handleGlobalKey = (e: KeyboardEvent) => {
      // Any key press immediately advances past the intro
      triggerDismiss();
    };

    window.addEventListener("keydown", handleGlobalKey);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [triggerDismiss]);

  return (
    <section
      className={`welcome-screen ${fading ? "welcome-screen-fading" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to AYAM Strategies"
      aria-describedby="welcome-instruction"
      tabIndex={0}
      autoFocus
      onClick={triggerDismiss}
      style={{
        transition: "opacity 500ms cubic-bezier(0.22, 0.61, 0.36, 1)",
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? "none" : "auto",
      }}
    >
      <div className="welcome-glow welcome-glow-one" aria-hidden="true" />
      <div className="welcome-glow welcome-glow-two" aria-hidden="true" />

      <div className="welcome-content" aria-live="polite">
        <div className="welcome-mark" aria-hidden="true">
          <OwlMascot mood="happy" character="ayi" size={72} />
        </div>
        <p className="welcome-eyebrow">A clearer path forward</p>
        <h1 className="welcome-title">
          <span>Welcome to</span>
          <strong>AYAM Strategies</strong>
        </h1>
        <p className="welcome-subtitle">Evidence-led business decisions, calmly explained.</p>
        <div className="welcome-rule" aria-hidden="true">
          <span />
        </div>
        <p id="welcome-instruction" className="welcome-enter">
          Continuing shortly · Tap anywhere to skip
        </p>
      </div>
    </section>
  );
}
