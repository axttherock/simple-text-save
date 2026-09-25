import OwlMascot from "@/components/OwlMascot";
import type { AyiMood } from "@/lib/ayi/types";

export type OwlMood = AyiMood;

interface OwlReactionProps {
  mood: OwlMood;
  message: string;
  heading?: string;
}

const MOOD_LABELS: Record<OwlMood, string> = {
  happy: "Ayi feels good about this",
  thinking: "Ayi thinks this is a close call",
  worried: "Ayi sees a reason to be careful",
};

export default function OwlReaction({ mood, message, heading }: OwlReactionProps) {
  return (
    <section
      className={`ayi-reaction ayi-reaction-${mood}`}
      aria-live="polite"
      aria-atomic="true"
      role="status"
    >
      <span className="ayi-sr-only">Ayi mood: {mood}.</span>
      <div className="ayi-reaction-avatar" aria-hidden="true">
        <OwlMascot mood={mood} character="ayi" size={88} />
        <span className="ayi-reaction-mood-mark">
          {mood === "happy" ? "✓" : mood === "thinking" ? "…" : "!"}
        </span>
      </div>
      <div className="ayi-reaction-copy">
        <p className="label">{heading ?? MOOD_LABELS[mood]}</p>
        <p>{message}</p>
      </div>
    </section>
  );
}
