import { createFileRoute } from "@tanstack/react-router";
import { AssurancePage } from "@/components/assurance/page";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  component: AssurancePage,
  head: () => ({
    meta: [{ property: "og:url", content: `${SITE}/` }],
    links: [{ rel: "canonical", href: `${SITE}/` }],
  }),
});
