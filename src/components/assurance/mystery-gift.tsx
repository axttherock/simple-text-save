// Sealed envelope under the Review plan: tap to break the seal, open the flap and unfold the letter.
// The letter text is always in the DOM (so the i18n walker translates it) and only shown once opened.
import { useId, useState } from "react";
import { AsMark } from "@/components/assurance/as-mark";

export function MysteryGift() {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={`a-gift${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="a-gift-env"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="a-gift-back" aria-hidden="true" />
        <span className="a-gift-letter" aria-hidden="true">
          <AsMark className="a-gift-letter-mark" />
          <span className="a-gift-letter-line" />
          <span className="a-gift-letter-line is-short" />
        </span>
        <span className="a-gift-front" aria-hidden="true" />
        <span className="a-gift-flap" aria-hidden="true" />
        <span className="a-gift-seal" aria-hidden="true">
          <AsMark className="a-gift-seal-mark" />
        </span>
        <span className="a-gift-label">
          <span className="a-gift-title">A little something beyond the report</span>
          <span className="a-gift-hint">{open ? "Tap to close" : "Tap to open"}</span>
        </span>
      </button>
      <div className="a-gift-reveal" id={id} aria-hidden={!open} inert={!open}>
        <div className="a-gift-note">
          <div className="a-gift-paper">
            <p>For those who choose the Review plan, we&apos;ve reserved an exclusive, lifetime-use privilege.</p>
            <p>Its value lies not only in what it offers, but in when you may choose to use it.</p>
            <p className="a-gift-sign">I&apos;ll gladly reveal the details before any commitment.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
