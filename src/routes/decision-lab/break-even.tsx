import { createFileRoute, redirect } from "@tanstack/react-router";

// Master-plan URL for the existing calculator. The calculator itself stays at /break-even (its public URL).
export const Route = createFileRoute("/decision-lab/break-even")({
  beforeLoad: () => {
    throw redirect({ to: "/break-even", statusCode: 301 });
  },
});
