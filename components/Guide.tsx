"use client";

// ============================================================
// AYAM — Phase 4: guide character presentation
// A small paper-cut companion with a speech bubble.
// Purely presentational: copy comes from lib/guide.ts.
// ============================================================

import OwlMascot from "@/components/OwlMascot";
import { GUIDE_NAME, GuideContext, guideLine } from "@/lib/guide";

interface GuideProps {
  context: GuideContext;
  /** Compact variant: smaller avatar, used inside modals. */
  compact?: boolean;
  onHide?: () => void;
}

export default function Guide({ context, compact = false, onHide }: GuideProps) {
  const line = guideLine(context);
  const size = compact ? 44 : 64;
  const mood = line.mood === "thinking" ? "thinking" : line.mood === "careful" ? "worried" : "happy";

  return (
    <div className={compact ? "guide guide-compact enter" : "guide enter"}>
      <div className="guide-avatar" style={{ width: size, height: size }}>
        <OwlMascot
          mood={mood}
          character="ayi"
          size={size}
          ariaHidden={true}
        />
      </div>

      <div className="guide-bubble">
        <p className="guide-name">{GUIDE_NAME}</p>
        <p className="guide-text">{line.text}</p>
      </div>

      {onHide && (
        <button type="button" className="guide-hide" onClick={onHide} aria-label={`Hide ${GUIDE_NAME}`}>
          Quiet mode
        </button>
      )}
    </div>
  );
}
