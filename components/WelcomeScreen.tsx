"use client";

interface Props {
  onDismiss: () => void;
}

export default function WelcomeScreen({ onDismiss }: Props) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDismiss();
    }
  };

  return (
    <section
      className="welcome-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to AYAM Strategies"
      aria-describedby="welcome-instruction"
      tabIndex={0}
      autoFocus
      onClick={onDismiss}
      onKeyDown={handleKeyDown}
    >
      <div className="welcome-glow welcome-glow-one" aria-hidden="true" />
      <div className="welcome-glow welcome-glow-two" aria-hidden="true" />

      <div className="welcome-content" aria-live="polite">
        <div className="welcome-mark" aria-hidden="true">
          <img src="/guide.png" alt="" />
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
          Click anywhere to continue
        </p>
      </div>
    </section>
  );
}
