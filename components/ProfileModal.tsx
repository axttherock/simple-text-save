"use client";

// ============================================================
// AYAM — Business Profile Onboarding Modal (spec §51)
// Skippable profile capture.
// ============================================================

import { useState } from "react";
import { BusinessProfile } from "@/lib/types";
import { isProfilePopulated } from "@/lib/profile";
import Guide from "@/components/Guide";

interface Props {
  initialProfile?: BusinessProfile | null;
  onSave: (profile: BusinessProfile) => void;
  onSkip: () => void;
}

const INDUSTRIES = [
  "Retail",
  "Food & Beverage",
  "Technology / Software",
  "Manufacturing",
  "Healthcare",
  "Education",
  "Real Estate",
  "Professional Services",
  "Logistics & Transportation",
  "Construction",
  "Other",
];

export default function ProfileModal({ initialProfile, onSave, onSkip }: Props) {
  const [profile, setProfile] = useState<BusinessProfile>(() => initialProfile ?? {});

  const hasProfileContent = isProfilePopulated(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasProfileContent) return;

    onSave(
      Object.fromEntries(
        Object.entries(profile)
          .map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])
          .filter(([, value]) => value),
      ) as BusinessProfile,
    );
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="sheet stack">
        <div className="stack-xs">
          <h2 id="profile-title" className="display">
            Tell Ayam about your business
          </h2>
          <p className="body">
            This context keeps research close to your market and geography. You can skip it and ask
            general questions instead.
          </p>
        </div>

        <Guide context="profile" compact />


        <form onSubmit={handleSubmit} className="stack-sm">
          <label className="field">
            <span>Industry</span>
            <select
              value={profile.industry || ""}
              onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
            >
              <option value="">Select industry…</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Product / category</span>
            <input
              type="text"
              placeholder="e.g. Specialty coffee, SaaS, B2B consulting"
              value={profile.productCategory || ""}
              onChange={(e) => setProfile({ ...profile, productCategory: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Country (2-letter code)</span>
            <input
              type="text"
              placeholder="e.g. US, IN, GB, NG"
              maxLength={2}
              value={profile.country || ""}
              onChange={(e) => setProfile({ ...profile, country: e.target.value.toUpperCase() })}
              style={{ textTransform: "uppercase" }}
            />
          </label>

          <label className="field">
            <span>City or region</span>
            <input
              type="text"
              placeholder="e.g. New York, Mumbai, London"
              value={profile.city || ""}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Current goal</span>
            <input
              type="text"
              placeholder="e.g. Open a second location, reduce churn"
              value={profile.goal || ""}
              onChange={(e) => setProfile({ ...profile, goal: e.target.value })}
            />
          </label>

          <div
            className="row"
            style={{ justifyContent: "space-between", flexWrap: "wrap", marginTop: "0.75rem" }}
          >
            <button type="button" className="btn-quiet" onClick={onSkip}>
              Skip for now
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-inline"
              disabled={!hasProfileContent}
            >
              Save profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
