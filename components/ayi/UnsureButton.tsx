interface UnsureButtonProps {
  estimate: number;
  onUseEstimate: (estimate: number) => void;
  controls?: string;
  label?: string;
  disabled?: boolean;
}

export default function UnsureButton({
  estimate,
  onUseEstimate,
  controls,
  label = "Not sure? Tap for a typical guess",
  disabled = false,
}: UnsureButtonProps) {
  return (
    <button
      type="button"
      className="ayi-unsure-button"
      aria-controls={controls}
      onClick={() => onUseEstimate(estimate)}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
