import { useEffect, useState } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
const RETRY_KEY = "ayam_file_retries";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

/** A page file could not be loaded (Chrome, Firefox and Safari wording). Happens when a new version is going live. */
const isMissingFile = (message: string) =>
  /dynamically imported module|Importing a module script failed/i.test(message);

/** Count of recent automatic reloads. Older than a minute counts as a fresh start. */
function recentRetries(): number {
  try {
    const [count, at] = (sessionStorage.getItem(RETRY_KEY) ?? "0:0").split(":").map(Number);
    return Date.now() - at < 60_000 ? count : 0;
  } catch {
    return MAX_RETRIES; // No storage means no way to stop a reload loop, so do not start one.
  }
}

/** Ask the server again for every page file, replacing any "not found" the browser has saved. */
async function refreshSavedFiles(message: string) {
  const urls = new Set(message.match(/https?:\/\/\S+?\.js/g) ?? []);
  document.querySelectorAll<HTMLLinkElement>('link[href*="/assets/"]').forEach((el) => urls.add(el.href));
  document.querySelectorAll<HTMLScriptElement>('script[src*="/assets/"]').forEach((el) => urls.add(el.src));
  await Promise.allSettled(
    [...urls].filter((u) => new URL(u, location.href).origin === location.origin).map((u) => fetch(u, { cache: "reload" })),
  );
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const message = errorMessage(error);
  const missingFile = isMissingFile(message);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!missingFile) return;
    const tries = recentRetries();
    if (tries >= MAX_RETRIES) {
      setGaveUp(true);
      return;
    }
    const timer = setTimeout(async () => {
      sessionStorage.setItem(RETRY_KEY, `${tries + 1}:${Date.now()}`);
      await refreshSavedFiles(message);
      window.location.reload();
    }, RETRY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [missingFile, message]);

  const updating = missingFile && !gaveUp;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-50 px-6 text-center text-zinc-900">
      {!updating && (
        <span className="text-red-500" aria-hidden="true">
          <TriangleAlert className="size-10" strokeWidth={2} />
        </span>
      )}
      <h1 className="text-lg font-semibold">{updating ? "One moment" : "Something went wrong"}</h1>
      <p className="max-w-md text-sm break-words text-zinc-500" role="status">
        {updating
          ? "The site was just updated. This page will reload by itself."
          : missingFile
            ? "Part of this page could not be loaded. Please reload it in a minute."
            : message}
      </p>
    </main>
  );
}
