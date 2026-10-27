// Introductory offer: first Decision Report (a shorter Review) is complimentary until OFFER_END.
// Pages render per request, so offer text disappears on its own once the date passes.
export const OFFER_END = "December 31, 2026";

// Noon UTC on Jan 1 so Dec 31 has fully ended in every US time zone.
const OFFER_ENDS_AT = Date.parse("2027-01-01T12:00:00Z");

export function offerActive(now = Date.now()) {
  return now < OFFER_ENDS_AT;
}
