// One index of everything readable on the site, used by the research library (/insights) and site search (/search).
// It reads the existing content files, so nothing has to be listed twice.
import { PUBLISHED_ARTICLES } from "@/lib/research";
import { GUIDES } from "@/lib/decision-guides";
import { PUBLISHED_WORK } from "@/lib/our-work";
import { PUBLISHED_CAPABILITIES } from "@/lib/capabilities";
import { INDUSTRIES } from "@/lib/industries";

export type LibraryKind = "Original research" | "Business brief" | "Decision playbook" | "Decision guide" | "Case study" | "Capability" | "Industry" | "Tool";

export type LibraryItem = {
  kind: LibraryKind;
  title: string;
  summary: string;
  href: string;
  topics: string[];
  date?: string;
  text: string; // lower-case text used for search
};

const TOOLS: { title: string; summary: string; href: string }[] = [
  { title: "Break-even calculator", summary: "The month a commitment pays for itself and the cash it needs.", href: "/break-even" },
  { title: "Hiring feasibility calculator", summary: "Monthly cost of a hire, the gross profit it must add, and payback.", href: "/decision-lab/hiring" },
  { title: "Cash runway calculator", summary: "Months until cash falls below the level you want to keep.", href: "/decision-lab/cash-runway" },
  { title: "Pricing impact simulator", summary: "What a price change does to contribution, and the volume you can lose.", href: "/decision-lab/pricing-impact" },
  { title: "Expansion feasibility calculator", summary: "Revenue a new site needs, payback and cash, net of moved sales.", href: "/decision-lab/expansion" },
];

const mk = (i: Omit<LibraryItem, "text">, extra = ""): LibraryItem => ({ ...i, text: `${i.title} ${i.summary} ${i.topics.join(" ")} ${extra}`.toLowerCase() });

export const LIBRARY: LibraryItem[] = [
  ...PUBLISHED_ARTICLES.map((a) =>
    mk(
      { kind: a.type, title: a.title, summary: a.dek, href: `/insights/${a.slug}`, topics: [a.category, ...a.topics], date: a.date },
      `${a.executiveSummary} ${a.keyFindings.join(" ")}`,
    ),
  ),
  ...GUIDES.map((g) => mk({ kind: "Decision guide", title: g.q, summary: g.intro, href: `/decisions/${g.slug}`, topics: ["Decision guide"] }, g.numbers.join(" "))),
  ...PUBLISHED_WORK.map((w) =>
    mk(
      { kind: "Case study", title: w.title, summary: w.headline, href: `/our-work/${w.slug}`, topics: [w.industry, w.service, w.outcomeType] },
      `${w.descriptor} ${w.profile} ${w.challenge.join(" ")} ${w.approach.map((a) => `${a.step} ${a.text}`).join(" ")}`,
    ),
  ),
  ...PUBLISHED_CAPABILITIES.map((c) => mk({ kind: "Capability", title: c.name, summary: c.summary, href: `/capabilities/${c.slug}`, topics: ["Capability"] }, c.questions.join(" "))),
  ...INDUSTRIES.map((i) => mk({ kind: "Industry", title: i.name, summary: i.overview, href: `/industries/${i.slug}`, topics: ["Industry"] }, i.decisions.join(" "))),
  ...TOOLS.map((t) => mk({ kind: "Tool", title: t.title, summary: t.summary, href: t.href, topics: ["Decision Lab"] })),
];

/** Every word in the query must appear somewhere in the item (simple, predictable full-text search). */
export function searchLibrary(query: string, items: LibraryItem[] = LIBRARY): LibraryItem[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  return items
    .map((it) => ({ it, score: words.reduce((s, w) => s + (it.title.toLowerCase().includes(w) ? 3 : it.text.includes(w) ? 1 : -100), 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.it);
}
