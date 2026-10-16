import { createFileRoute } from "@tanstack/react-router";
import { AssurancePage } from "@/components/assurance/page";

export const Route = createFileRoute("/")({ component: AssurancePage });
