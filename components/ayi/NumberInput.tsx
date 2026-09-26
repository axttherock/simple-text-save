"use client";

import { useState, useEffect } from "react";
import UnsureButton from "@/components/ayi/UnsureButton";
import type { AyiNumericValue, AyiValueSource } from "@/components/ayi/types";

export interface NumberInputProps {
  id: string;
  label: string;
  value: number | null;
  source?: AyiValueSource | null;
  onChange: (next: AyiNumericValue) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  helpText?: string;
  estimate?: number;
  estimateLabel?: string;
  required?: boolean;
  disabled?: boolean;
  inputMode?: "decimal" | "numeric";
  showStepper?: boolean;
}

const SOURCE_LABELS: Record<AyiValueSource, string> = {
  user: "Your number",
  estimated: "Ayi's typical guess",
  itemized: "Added from your list",
};

function parseNumber(raw: string): number | null {
  if (raw.trim() === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function NumberInput({
  id,
  label,
  value,
  source = null,
  onChange,
  min = 0,
  max,
  step = 1,
  prefix,
  suffix,
  placeholder,
  helpText,
  estimate,
  estimateLabel,
  required = false,
  disabled = false,
  inputMode = "decimal",
  showStepper = true,
}: NumberInputProps) {
  const [localValue, setLocalValue] = useState<string>(
    value !== null && value !== undefined ? String(value) : "",
  );
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    // Only synchronize from external value prop when the field is not actively focused.
    // This prevents re-render resets and cursor jumps mid-typing or on refocus.
    if (!isFocused) {
      // Intentional prop-to-draft synchronization after editing has finished.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalValue(value !== null && value !== undefined ? String(value) : "");
    }
  }, [value, isFocused]);

  const helpId = helpText ? `${id}-help` : undefined;
  const sourceId = source ? `${id}-source` : undefined;
  const describedBy = [helpId, sourceId].filter(Boolean).join(" ") || undefined;

  const handleStep = (direction: -1 | 1) => {
    const current = value ?? min ?? 0;
    const rawNext = current + direction * step;
    const clamped = Math.max(
      min ?? -Infinity,
      Math.min(max ?? Infinity, Number(rawNext.toFixed(4))),
    );
    onChange({ value: clamped, source: "user" });
    setLocalValue(String(clamped));
  };

  return (
    <div className={`ayi-number-field ${source ? `ayi-number-field-${source}` : ""}`}>
      <div className="ayi-number-field-heading">
        <label htmlFor={id}>{label}</label>
        {source && (
          <span className={`ayi-source-badge ayi-source-badge-${source}`} id={sourceId}>
            {source === "estimated" && <span aria-hidden="true">~ </span>}
            {SOURCE_LABELS[source]}
          </span>
        )}
      </div>

      <div className="ayi-number-input-wrap">
        <div className="ayi-number-input-inner">
          {prefix && <span className="ayi-number-affix ayi-number-prefix">{prefix}</span>}
          <input
            id={id}
            className={`ayi-number-input ${suffix ? "has-suffix" : ""}`}
            type="number"
            inputMode={inputMode}
            value={localValue}
            min={min}
            max={max}
            step={step}
            placeholder={placeholder}
            aria-describedby={describedBy}
            required={required}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              // Only reformat display on blur, never on keystroke or refocus
              if (value !== null && value !== undefined) {
                setLocalValue(String(value));
              }
            }}
            onChange={(event) => {
              const raw = event.target.value;
              setLocalValue(raw);
              onChange({
                value: parseNumber(raw),
                source: raw.trim() === "" ? null : "user",
              });
            }}
          />
          {suffix && <span className="ayi-number-affix ayi-number-suffix">{suffix}</span>}
        </div>

        {showStepper && (
          <div className="ayi-number-stepper" aria-label="Step adjustments">
            <button
              type="button"
              className="ayi-stepper-btn"
              aria-label={`Decrease ${label}`}
              disabled={disabled || (min !== undefined && (value ?? 0) <= min)}
              onClick={() => handleStep(-1)}
            >
              −
            </button>
            <button
              type="button"
              className="ayi-stepper-btn"
              aria-label={`Increase ${label}`}
              disabled={disabled || (max !== undefined && (value ?? 0) >= max)}
              onClick={() => handleStep(1)}
            >
              +
            </button>
          </div>
        )}
      </div>

      {helpText && (
        <p className="ayi-field-help" id={helpId}>
          {helpText}
        </p>
      )}

      {estimate !== undefined && (
        <UnsureButton
          estimate={estimate}
          controls={id}
          label={estimateLabel}
          disabled={disabled}
          onUseEstimate={(nextEstimate) =>
            onChange({ value: nextEstimate, source: "estimated" })
          }
        />
      )}
    </div>
  );
}

export interface PercentInputProps
  extends Omit<NumberInputProps, "prefix" | "suffix" | "inputMode"> {}

export function PercentInput({ min = 0, max = 100, step = 1, ...props }: PercentInputProps) {
  return <NumberInput {...props} min={min} max={max} step={step} suffix="%" inputMode="decimal" />;
}
