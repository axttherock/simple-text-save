"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface NumberFieldProps {
  id: string;
  label: string;
  value: number | "";
  onChange: (value: number | "") => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
}: NumberFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const caret = useRef<{ start: number | null; end: number | null }>({
    start: null,
    end: null,
  });

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && caret.current.start !== null) {
      input.setSelectionRange(caret.current.start, caret.current.end);
    }
  }, [value]);

  return (
    <div className="ayam-field">
      <label className="ayam-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="ayam-field__control">
        {prefix && <span className="ayam-field__affix">{prefix}</span>}
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          className="ayam-field__input"
          value={value === "" ? "" : String(value)}
          onChange={(event) => {
            caret.current = {
              start: event.target.selectionStart,
              end: event.target.selectionEnd,
            };
            const raw = event.target.value;
            if (raw === "") {
              onChange("");
              return;
            }
            const parsed = Number(raw);
            if (Number.isFinite(parsed) && parsed >= 0) onChange(parsed);
          }}
          placeholder={placeholder}
        />
        {suffix && <span className="ayam-field__affix ayam-field__affix--suffix">{suffix}</span>}
      </div>
    </div>
  );
}

export function AyiDisclosure({
  children,
  title = "How Ayi worked this out",
}: {
  children: ReactNode;
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="ayam-disclosure">
      <button
        type="button"
        className="ayam-disclosure__toggle"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className={`ayam-disclosure__chevron ${open ? "is-open" : ""}`} aria-hidden="true">
          ▾
        </span>
      </button>
      <div
        className="ayam-disclosure__body"
        style={{ maxHeight: open ? "1000px" : 0 }}
      >
        <div className="ayam-disclosure__inner">
          {children}
        </div>
      </div>
    </div>
  );
}

export function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (from === value) return;

    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / 500, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span>{Math.round(display).toLocaleString()}</span>;
}

export function ResultBand({
  tone,
  children,
}: {
  tone: "good" | "caution" | "risk" | "neutral";
  children: ReactNode;
}) {
  return <div className={`ayam-result ayam-result--${tone}`}>{children}</div>;
}
