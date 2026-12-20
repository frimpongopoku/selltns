import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/** "How this works" — opens the matching guide in a new tab. */
export function GuideLink({ slug, label = "How this works", className }: { slug: string; label?: string; className?: string }) {
  return (
    <Link
      href={`/help/guides/${slug}`}
      target="_blank"
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <BookOpen className="h-4 w-4" />
      {label}
    </Link>
  );
}
