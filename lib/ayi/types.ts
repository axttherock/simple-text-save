export type AyiValueSource = "user" | "estimated" | "itemized";

export type AyiMood = "happy" | "thinking" | "worried";

export interface SourcedValue<T> {
  value: T;
  source: AyiValueSource;
}

export type SourcedNumber = SourcedValue<number>;

export interface AyiCalculatorOutput<TResult> {
  result: TResult;
  mood: AyiMood;
  message: string;
}
