"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StepIndicator({
  current,
  total,
  labels,
}: {
  current: number;
  total: number;
  labels?: string[];
}) {
  return (
    <div
      className="ayam-steps"
      role="progressbar"
      aria-label={`Step ${current} of ${total}`}
      aria-valuenow={current}
      aria-valuemin={1}
      aria-valuemax={total}
    >
      {Array.from({ length: total }, (_, index) => index + 1).map((step) => (
        <div key={step} className="ayam-steps__item">
          <span
            className={`ayam-steps__dot ${
              step < current ? "is-done" : step === current ? "is-current" : ""
            }`}
          >
            {step < current ? "✓" : step}
          </span>
          {labels?.[step - 1] && <span className="ayam-steps__label">{labels[step - 1]}</span>}
        </div>
      ))}
    </div>
  );
}

export function ChatBubble({
  from,
  children,
}: {
  from: "owl" | "user";
  children: ReactNode;
}) {
  return (
    <div className={`ayam-bubble-row ayam-bubble-row--${from}`}>
      {from === "owl" && (
        <div className="ayam-bubble-avatar" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/owl-mascot.png" alt="" />
        </div>
      )}
      <div className={`ayam-bubble ayam-bubble--${from}`}>{children}</div>
    </div>
  );
}

export function ChatThread({ children }: { children: ReactNode }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  });

  return (
    <div className="ayam-thread">
      {children}
      <div ref={bottomRef} />
    </div>
  );
}

export function FreeTextComposer({
  value,
  onChange,
  onSend,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="ayam-composer">
      <textarea
        className="ayam-composer__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (value.trim() && !disabled) onSend();
          }
        }}
        placeholder={placeholder}
        rows={3}
        maxLength={1_000}
      />
      <div className="ayam-composer__row">
        <span className="ayam-composer__hint">Enter to send · Shift+Enter for a new line</span>
        <button
          type="button"
          className="ayam-composer__send"
          disabled={!value.trim() || disabled}
          onClick={onSend}
        >
          Ask
        </button>
      </div>
    </div>
  );
}
