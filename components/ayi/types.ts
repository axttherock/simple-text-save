export type AyiValueSource = "user" | "estimated" | "itemized";

export interface AyiNumericValue {
  value: number | null;
  source: AyiValueSource | null;
}

export interface AyiLineItem {
  id: string;
  label: string;
  value: number | null;
}

export interface AyiPickerOption {
  value: string;
  label: string;
  defaultValue: number;
  description?: string;
}
