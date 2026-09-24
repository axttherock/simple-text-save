"use client";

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
}: NumberInputProps) {
  const helpId = helpText ? `${id}-help` : undefined;
  const sourceId = source ? `${id}-source` : undefined;
  const describedBy = [helpId, sourceId].filter(Boolean).join(" ") || undefined;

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
        {prefix && <span className="ayi-number-affix ayi-number-prefix">{prefix}</span>}
        <input
          id={id}
          className="ayi-number-input"
          type="number"
          inputMode={inputMode}
          value={value ?? ""}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          aria-describedby={describedBy}
          required={required}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              value: parseNumber(event.target.value),
              source: event.target.value.trim() === "" ? null : "user",
            })
          }
        />
        {suffix && <span className="ayi-number-affix ayi-number-suffix">{suffix}</span>}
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
