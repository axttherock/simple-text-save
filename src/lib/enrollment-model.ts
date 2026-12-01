// Enrollment-season decision model (anonymized), used on /our-work/insurance-agency-enrollment-hours.
// A port of the core logic of the AYAM workbook. Every input is a stand-in from the report, not client data.
// Comparison is per 100 members and per 100 leads, on one basis: commission after reversals, every team hour costed.
// Pure functions only, so the numbers can be tested on their own (src/lib/enrollment-model.test.ts).

export type ModelInputs = {
  saveRate: number; // called members who stay because of the call, per member called
  minutesPerCall: number;
  costPerLead: number;
  leadConversion: number; // leads that become members still paying after 90 days
  hoursToSign: number; // team hours to sign one new member
};

export const fixed = {
  groupSize: 100,
  shareCalled: 0.4,
  commissionPerMonth: 25,
  monthsPerSeason: 10,
  chargebackRate: 0.03,
  hourCost: 30,
  renewHours: 0.5,
  leads: 100,
  // capacity
  members: 500,
  leavingCarrierShare: 0.2,
  hoursPerLeavingMember: 1.5,
  highNeedShare: 0.15,
  hoursPerHighNeed: 3,
  hoursPerWeek: 50,
  weeksToDeadline: 44 / 7,
};

export const standIn: ModelInputs = {
  saveRate: 0.1,
  minutesPerCall: 25,
  costPerLead: 15,
  leadConversion: 0.12,
  hoursToSign: 3,
};

/** Low / high ranges used for the sensitivity analysis (from the workbook) */
export const ranges: Record<keyof ModelInputs, { low: number; high: number; label: string; format: (v: number) => string }> = {
  saveRate: { low: 0.05, high: 0.15, label: "Called members who stay because of the call", format: (v) => `${Math.round(v * 1000) / 10} in 100` },
  minutesPerCall: { low: 15, high: 35, label: "Minutes per call", format: (v) => `${v} min` },
  hoursToSign: { low: 2, high: 4, label: "Team hours to sign one new member", format: (v) => `${v} h` },
  costPerLead: { low: 10, high: 20, label: "Cost per lead", format: (v) => `$${v}` },
  leadConversion: { low: 0.09, high: 0.15, label: "Leads that become paying members", format: (v) => `${Math.round(v * 100)}%` },
};

const commissionPerKept = fixed.commissionPerMonth * fixed.monthsPerSeason * (1 - fixed.chargebackRate);

export function runModel(i: ModelInputs) {
  // A. Renewals, per 100 members
  const called = fixed.groupSize * fixed.shareCalled;
  const callHours = (called * i.minutesPerCall) / 60;
  const saves = called * i.saveRate;
  const protectedCommission = saves * commissionPerKept;
  const callCost = callHours * fixed.hourCost;
  const renewCost = saves * fixed.renewHours * fixed.hourCost;
  const renewTeamHours = callHours + saves * fixed.renewHours;
  const renewNet = protectedCommission - callCost - renewCost;
  const renewPerHour = renewTeamHours > 0 ? renewNet / renewTeamHours : NaN;
  const renewRoi = callCost + renewCost > 0 ? protectedCommission / (callCost + renewCost) : NaN;

  // B. New customers, per 100 leads
  const newMembers = fixed.leads * i.leadConversion;
  const leadCost = fixed.leads * i.costPerLead;
  const newTeamHours = newMembers * i.hoursToSign;
  const newTeamCost = newTeamHours * fixed.hourCost;
  const newCommission = newMembers * commissionPerKept;
  const newNet = newCommission - leadCost - newTeamCost;
  const newPerHour = newTeamHours > 0 ? newNet / newTeamHours : 0;
  const newRoi = leadCost + newTeamCost > 0 ? newCommission / (leadCost + newTeamCost) : NaN;
  const paybackLine = commissionPerKept - i.hoursToSign * fixed.hourCost;

  // C. The call: save rate at which both options earn the same per team hour
  const n = Math.max(newPerHour, 0);
  const flipDenominator = called * (commissionPerKept - fixed.renewHours * fixed.hourCost) - called * fixed.renewHours * n;
  // Unavailable (NaN) when calls can never match new customers, rather than an invented value.
  const flipSaveRate = flipDenominator > 0 ? (callCost + callHours * n) / flipDenominator : NaN;

  return {
    commissionPerKept,
    renew: { called, callHours, saves, protectedCommission, callCost, renewCost, teamHours: renewTeamHours, net: renewNet, perHour: renewPerHour, roi: renewRoi },
    acquire: { newMembers, leadCost, teamHours: newTeamHours, teamCost: newTeamCost, commission: newCommission, net: newNet, perHour: newPerHour, roi: newRoi, paybackLine },
    gap: renewPerHour - newPerHour,
    call: !Number.isFinite(renewPerHour) ? null : renewPerHour >= newPerHour ? ("RETAIN FIRST" as const) : ("WIN NEW FIRST" as const),
    flipSaveRate,
  };
}

/** Capacity before the coverage deadline (independent of the five drivers) */
export function capacity() {
  const leaving = fixed.members * fixed.leavingCarrierShare;
  const highNeed = (fixed.members - leaving) * fixed.highNeedShare;
  const mustDo = leaving * fixed.hoursPerLeavingMember + highNeed * fixed.hoursPerHighNeed;
  const available = fixed.hoursPerWeek * fixed.weeksToDeadline;
  return { mustDo, available, utilisation: mustDo / available };
}

/** One-at-a-time sensitivity: swing in the per-hour gap for each driver, ranked */
export function sensitivity(base: ModelInputs = standIn) {
  const baseGap = runModel(base).gap;
  return (Object.keys(ranges) as (keyof ModelInputs)[])
    .map((key) => {
      const r = ranges[key];
      const low = runModel({ ...base, [key]: r.low }).gap;
      const high = runModel({ ...base, [key]: r.high }).gap;
      return { key, label: r.label, lowValue: r.format(r.low), highValue: r.format(r.high), low, high, swing: Math.abs(high - low), flips: Math.sign(low) !== Math.sign(high) };
    })
    .sort((a, b) => b.swing - a.swing)
    .map((row) => ({ ...row, baseGap }));
}
