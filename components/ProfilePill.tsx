"use client";

// ============================================================
// AYAM — Context Pill UI
// Shows the active business context on the main page.
// ============================================================

import { BusinessProfile } from "@/lib/types";

interface Props {
  profile: BusinessProfile;
  onEdit: () => void;
  onClear: () => void;
}

export default function ProfilePill({ profile, onEdit, onClear }: Props) {
  const parts: string[] = [];
  if (profile.industry) parts.push(profile.industry);
  if (profile.productCategory) parts.push(`(${profile.productCategory})`);
  if (profile.city || profile.country) {
    const loc = [profile.city, profile.country].filter(Boolean).join(", ");
    parts.push(`in ${loc}`);
  }

  if (parts.length === 0) return null;

  return (
    <div className="pill enter" style={{ marginBottom: "1.25rem" }}>
      <span>
        <span className="label" style={{ marginRight: "0.4rem" }}>
          Context
        </span>
        {parts.join(" ")}
      </span>
      <span className="pill-divider">
        <button type="button" className="btn-link" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="btn-link btn-link-warn" onClick={onClear}>
          Clear
        </button>
      </span>
    </div>
  );
}
