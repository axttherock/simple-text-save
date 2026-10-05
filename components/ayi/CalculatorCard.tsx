import Link from "next/link";

import ToolIcon from "@/components/ToolIcon";

interface CalculatorCardProps {
  title: string;
  href: string;
  iconSrc: string;
  description?: string;
  actionLabel?: string;
}

export default function CalculatorCard({
  title,
  href,
  iconSrc,
  description,
  actionLabel = "Open",
}: CalculatorCardProps) {
  return (
    <article className="ayi-calculator-card">
      <div className="ayi-calculator-card-icon" aria-hidden="true">
        <ToolIcon src={iconSrc} sizes="48px" />
      </div>
      <div className="ayi-calculator-card-copy">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <Link className="btn btn-ghost ayi-calculator-card-link" href={href}>
        {actionLabel}
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
