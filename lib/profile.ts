"use client";

// ============================================================
// AYAM — Business Profile (localStorage)
// No DB required per user decision. Zero friction.
// ============================================================

import { BusinessProfile } from "@/lib/types";

const PROFILE_KEY = "ayam_business_profile";
const ONBOARDING_SKIPPED_KEY = "ayam_onboarding_skipped";

export function isProfilePopulated(
  profile: BusinessProfile | null | undefined,
): profile is BusinessProfile {
  return Boolean(
    profile &&
      Object.values(profile).some(
        (value) => typeof value === "string" && value.trim().length > 0,
      ),
  );
}

export function getStoredProfile(): BusinessProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const profile = JSON.parse(raw) as BusinessProfile;
    return isProfilePopulated(profile) ? profile : null;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: BusinessProfile): void {
  if (typeof window === "undefined" || !isProfilePopulated(profile)) return;
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function hasSkippedOnboarding(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ONBOARDING_SKIPPED_KEY) === "true";
}

export function markOnboardingSkipped(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ONBOARDING_SKIPPED_KEY, "true");
}

export function clearProfile(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(ONBOARDING_SKIPPED_KEY);
}
