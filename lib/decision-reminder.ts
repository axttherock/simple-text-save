interface DecisionReminderInput {
  id: string;
  reviewDate: string;
}

function compactDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Review date must use YYYY-MM-DD.");
  return value.replaceAll("-", "");
}

function nextDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Review date is invalid.");
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function timestamp(value: Date): string {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function safeUid(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
}

function fold(line: string): string {
  if (line.length <= 74) return line;
  const chunks: string[] = [];
  for (let offset = 0; offset < line.length; offset += 74) {
    chunks.push(`${offset === 0 ? "" : " "}${line.slice(offset, offset + 74)}`);
  }
  return chunks.join("\r\n");
}

export function buildDecisionReviewIcs(
  input: DecisionReminderInput,
  now = new Date(),
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AYAM Strategies//Decision Review//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${safeUid(input.id)}@ayam-strategies.vercel.app`,
    `DTSTAMP:${timestamp(now)}`,
    `DTSTART;VALUE=DATE:${compactDate(input.reviewDate)}`,
    `DTEND;VALUE=DATE:${nextDate(input.reviewDate)}`,
    "SUMMARY:Review an AYAM decision",
    "DESCRIPTION:Review the expected outcome and record what actually happened. Open https://ayam-strategies.vercel.app/decisions",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:An AYAM decision review is due tomorrow",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
