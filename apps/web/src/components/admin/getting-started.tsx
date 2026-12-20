"use client";

import Link from "next/link";
import { Check, ChevronRight, Compass, Copy, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useStoredFlag } from "@/lib/use-stored-flag";
import { useTour } from "./tour/product-tour";

// The dashboard's "Get your shop ready" list. Most items tick themselves
// off from real data (worked out on the server); "Share your link" can't be
// detected, so copying the link from here is what ticks it. Hidden for good
// once everything is done and the vendor closes it, or whenever they close
// it early.

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  done: boolean;
  href?: string;
  guide: string;
}

export function checklistKey(userId: string, what: string) {
  return `selltns:checklist:${what}:${userId}`;
}

export function GettingStarted({
  items: serverItems,
  userId,
  shopUrl,
}: {
  items: ChecklistItem[];
  userId: string;
  shopUrl: string;
}) {
  const tour = useTour();
  const [hidden, setHidden] = useStoredFlag(checklistKey(userId, "hidden"));
  const [shared, setShared] = useStoredFlag(checklistKey(userId, "shared"));

  const items = serverItems.map((i) => (i.id === "share" ? { ...i, done: i.done || shared } : i));
  const doneCount = items.filter((i) => i.done).length;
  const allDone = doneCount === items.length;
  const nextId = items.find((i) => !i.done)?.id;

  // Rendered on the server as nothing, so a closed list never flashes in.
  if (hidden === null || hidden) return null;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shopUrl);
      toast.success("Link copied. Paste it in your bio, status or group chats");
    } catch {
      toast.error("Couldn't copy. Your link is " + shopUrl);
    }
    setShared();
  }

  function hide() {
    setHidden();
  }

  return (
    <section
      data-tour="checklist"
      className="mt-6 animate-in overflow-hidden rounded-xl border bg-card fade-in-0 slide-in-from-bottom-1 duration-300 fill-mode-both"
      aria-labelledby="getting-started-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4">
        <div>
          <h2 id="getting-started-title" className="font-medium">
            {allDone ? "Your shop is ready" : "Get your shop ready"}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {allDone
              ? "Everything's set up. Keep an eye on Orders for new requests."
              : `${doneCount} of ${items.length} done`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {tour && (
            <button
              type="button"
              onClick={tour.start}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Compass className="h-4 w-4" />
              Take the tour
            </button>
          )}
          <button
            type="button"
            onClick={hide}
            aria-label="Hide this checklist"
            title="Hide"
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mx-5 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full origin-left rounded-full bg-emerald-600 transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${doneCount / items.length})` }}
        />
      </div>
      <ol className="mt-3 divide-y">
        {items.map((item) => {
          const isNext = item.id === nextId;
          const content = (
            <>
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                  item.done && "border-emerald-600 bg-emerald-600 text-white",
                  isNext && "border-foreground",
                )}
              >
                {item.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm font-medium", item.done && "text-muted-foreground line-through")}>
                  {item.title}
                </span>
                {!item.done && (
                  <span className="mt-0.5 block text-sm text-pretty text-muted-foreground">{item.description}</span>
                )}
              </span>
            </>
          );
          return (
            <li key={item.id} className={cn("flex items-center gap-2 px-5 py-3", isNext && "bg-muted/40")}>
              {item.id === "share" && !item.done ? (
                <div className="flex min-w-0 flex-1 items-center gap-3">{content}</div>
              ) : item.href && !item.done ? (
                <Link href={item.href} className="group flex min-w-0 flex-1 items-center gap-3">
                  {content}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-3">{content}</div>
              )}
              {item.id === "share" && !item.done && (
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-[background-color,transform] hover:bg-muted active:scale-[0.97]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy link
                </button>
              )}
              {!item.done && (
                <Link
                  href={`/help/guides/${item.guide}`}
                  target="_blank"
                  className="hidden shrink-0 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-block"
                >
                  How?
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
