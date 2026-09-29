"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

interface SplashScreenProps {
  wingsOpenSrc: string;
  onDismiss: () => void;
  displayMs?: number;
  retreatMs?: number;
  fadeMs?: number;
  title?: string;
  tagline?: string;
}

export default function SplashScreen({
  wingsOpenSrc,
  onDismiss,
  displayMs = 2400,
  retreatMs = 1200,
  fadeMs = 700,
  title = "AYAM Strategies",
  tagline = "Evidence-led business decisions, calmly explained.",
}: SplashScreenProps) {
  const [phase, setPhase] = useState<"visible" | "retreating" | "fading">("visible");
  const dismissingRef = useRef(false);
  const retreatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    setPhase("retreating");
    retreatTimerRef.current = setTimeout(() => setPhase("fading"), retreatMs);
    removeTimerRef.current = setTimeout(onDismiss, retreatMs + fadeMs);
  }, [fadeMs, onDismiss, retreatMs]);

  useEffect(() => {
    const fadeTimer = setTimeout(dismiss, displayMs);
    const handleKey = () => dismiss();
    window.addEventListener("keydown", handleKey);

    return () => {
      clearTimeout(fadeTimer);
      if (retreatTimerRef.current) clearTimeout(retreatTimerRef.current);
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
      window.removeEventListener("keydown", handleKey);
    };
  }, [dismiss, displayMs]);

  return (
    <section
      className={`ayam-splash is-${phase}`}
      style={{ transitionDuration: `${fadeMs}ms` }}
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to AYAM Strategies"
      aria-describedby="ayam-splash-instruction"
      tabIndex={0}
      autoFocus
    >
      <div className="ayam-splash__content">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wingsOpenSrc}
          alt=""
          className={`ayam-splash__owl ${phase !== "visible" ? "is-retreating" : ""}`}
          style={{ "--retreat-duration": `${retreatMs}ms` } as CSSProperties}
        />
        <p className="ayam-splash__eyebrow">A clearer path forward</p>
        <h1 className="ayam-splash__title">
          Welcome to
          <br />
          {title}
        </h1>
        <p className="ayam-splash__tagline">{tagline}</p>
        <p id="ayam-splash-instruction" className="ayam-splash__instruction">
          Continuing shortly · Tap anywhere to skip
        </p>
      </div>
    </section>
  );
}
