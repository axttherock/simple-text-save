import { createFileRoute } from "@tanstack/react-router";
import { ObsidianPage } from "@/components/obsidian/landing";

export const Route = createFileRoute("/")({ component: ObsidianPage });
