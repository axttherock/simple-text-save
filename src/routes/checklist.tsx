import { useI18nStart } from "@/lib/i18n/use";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";

const ITEMS = [
  "Separate what you pay yourself from the profit of the business.",
  "List personal costs that run through the company: a car, a phone, family travel.",
  "Mark a one-off legal bill, a move, or a lawsuit so a buyer does not treat it as every year.",
  "Write down who the revenue depends on. One customer over half the income is a risk you must show.",
  "Name the work that only you know how to do, and what happens if you step away.",
  "Match any loan to the life of the thing it bought. A payment after the thing is gone is a problem.",
  "Know how much cash a buyer must leave in the business for it to keep running.",
  "Put the lease, the main suppliers, and the largest customers in writing.",
  "Make the last three years followable. A buyer who cannot see the cash will cut the price.",
  "Decide what you will not promise: a price, a date, or a result you cannot show.",
];

export const Route = createFileRoute("/checklist")({
  component: ChecklistPage,
  head: () =>
    pageHead({
      title: "10 things to fix before you sell · AYAM Strategies",
      description:
        "A free checklist for owners: ten things a buyer will ask about before you sell your business.",
      path: "/checklist",
    }),
});

function ChecklistPage() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main>
      <article className="ob-check">
        <p className="ob-kicker">AYAM Strategies</p>
        <h1>10 things to fix before you sell.</h1>
        <p className="ob-lead">
          A short list for an owner. It is not a valuation, and it is not legal or tax advice. Use it to see what a buyer will ask.
        </p>
        <ol>
          {ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="ob-note">
          <Link to="/">Back to AYAM Strategies</Link>
        </p>
      </article>
      </main>
      <SiteFooter />
    </div>
  );
}
