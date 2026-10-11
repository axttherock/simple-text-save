import type { AyiCalculatorOutput, AyiValueSource } from "@/lib/ayi/types";

export interface AffectedGroup {
  id: string;
  label: string;
  checked: boolean;
  source: AyiValueSource;
}

export interface WhoElseDoesThisAffectInput {
  groups: AffectedGroup[];
}

export interface WhoElseDoesThisAffectResult {
  checked: AffectedGroup[];
  unchecked: AffectedGroup[];
  checkedCount: number;
  totalCount: number;
}

function names(groups: AffectedGroup[]): string {
  return groups.map((group) => group.label).join(", ");
}

export function whoElseDoesThisAffect(
  input: WhoElseDoesThisAffectInput,
): AyiCalculatorOutput<WhoElseDoesThisAffectResult> {
  if (input.groups.length === 0) throw new RangeError("At least one affected group is required.");
  const checked = input.groups.filter((group) => group.checked);
  const unchecked = input.groups.filter((group) => !group.checked);
  const result: WhoElseDoesThisAffectResult = {
    checked,
    unchecked,
    checkedCount: checked.length,
    totalCount: input.groups.length,
  };

  if (unchecked.length === 0) {
    return {
      result,
      mood: "happy",
      message: `You've thought about ${names(checked)}. Nice — you've checked the full circle before deciding.`,
    };
  }

  if (checked.length === 0) {
    return {
      result,
      mood: "worried",
      message: `Before you decide, it's worth thinking about ${names(unchecked)} — decisions that look simple usually touch more people (and paperwork) than we first think.`,
    };
  }

  return {
    result,
    mood: "thinking",
    message: `You've thought about ${names(checked)}. Before you decide, it's worth also thinking about ${names(unchecked)} — decisions that look simple usually touch more people (and paperwork) than we first think.`,
  };
}
