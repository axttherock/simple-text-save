import Link from "next/link";
import type { ReactNode } from "react";

interface CalculatorCardProps {
  title: string;
  href: string;
  icon: ReactNode;
  description?: string;
  actionLabel?: string;
}

export default function CalculatorCard({
  title,
  href,
  icon,
  description,
  actionLabel = "Open",
}: CalculatorCardProps) {
  return (
    <article className="ayi-calculator-card">
      <div className="ayi-calculator-card-icon" aria-hidden="true">
        {icon}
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
