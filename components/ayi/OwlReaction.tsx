import type { AyiMood } from "@/lib/ayi/types";

export type OwlMood = AyiMood;

interface OwlReactionProps {
  mood: OwlMood;
  message: string;
  heading?: string;
}

const MOOD_LABELS: Record<OwlMood, string> = {
  happy: "The numbers clear this",
  thinking: "This is a close call",
  worried: "There is a reason to be careful",
};

export default function OwlReaction({ mood, message, heading }: OwlReactionProps) {
  return (
    <section
      className={`ayi-reaction ayi-reaction-${mood}`}
      aria-live="polite"
      aria-atomic="true"
      role="status"
    >
      <div className="ayi-reaction-copy">
        <p className="label">{heading ?? MOOD_LABELS[mood]}</p>
        <p>{message}</p>
      </div>
    </section>
  );
}
