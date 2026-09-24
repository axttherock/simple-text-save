"use client";

import NumberInput from "@/components/ayi/NumberInput";
import type {
  AyiNumericValue,
  AyiPickerOption,
  AyiValueSource,
} from "@/components/ayi/types";

interface PickerWithDefaultProps {
  id: string;
  label: string;
  options: AyiPickerOption[];
  selectedValue: string;
  onSelectedValueChange: (value: string) => void;
  numberLabel: string;
  numberValue: number | null;
  numberSource?: AyiValueSource | null;
  onNumberChange: (next: AyiNumericValue) => void;
  numberSuffix?: string;
  helpText?: string;
  min?: number;
  max?: number;
  step?: number;
}

export default function PickerWithDefault({
  id,
  label,
  options,
  selectedValue,
  onSelectedValueChange,
  numberLabel,
  numberValue,
  numberSource = null,
  onNumberChange,
  numberSuffix,
  helpText,
  min = 0,
  max,
  step = 1,
}: PickerWithDefaultProps) {
  const selectedOption = options.find((option) => option.value === selectedValue);

  function selectOption(nextValue: string) {
    const option = options.find((candidate) => candidate.value === nextValue);
    onSelectedValueChange(nextValue);
    if (option) {
      onNumberChange({ value: option.defaultValue, source: "estimated" });
    }
  }

  return (
    <div className="ayi-picker-with-default">
      <label htmlFor={`${id}-picker`}>{label}</label>
      <select
        id={`${id}-picker`}
        value={selectedValue}
        onChange={(event) => selectOption(event.target.value)}
      >
        <option value="" disabled>
          Choose one
        </option>
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {selectedOption?.description && <p className="ayi-field-help">{selectedOption.description}</p>}

      <NumberInput
        id={`${id}-number`}
        label={numberLabel}
        value={numberValue}
        source={numberSource}
        onChange={onNumberChange}
        suffix={numberSuffix}
        helpText={helpText}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}
