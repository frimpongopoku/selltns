"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// Limits match the API (apps/api/src/common/seo-text.ts).
export const SEO_TITLE_MAX = 80;
export const SEO_DESCRIPTION_MAX = 300;

// Title + description for search and link previews, with a preview of the
// card WhatsApp, Instagram and Facebook show when the link is shared.
// Blank fields show the fallback in grey, so it's clear what's used instead.
export function SearchSharingFields({
  idPrefix,
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  fallbackTitle,
  fallbackDescription,
  image,
  domain,
}: {
  idPrefix: string;
  title: string;
  description: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  image?: string | null;
  domain: string;
}) {
  const shownTitle = title.trim() || fallbackTitle;
  const shownDescription = description.trim() || fallbackDescription;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor={`${idPrefix}-seo-title`}>Title</Label>
          <Counter value={title} max={SEO_TITLE_MAX} soft={60} />
        </div>
        <Input
          id={`${idPrefix}-seo-title`}
          className="mt-1.5"
          maxLength={SEO_TITLE_MAX}
          placeholder={fallbackTitle}
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
        />
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor={`${idPrefix}-seo-description`}>Description</Label>
          <Counter value={description} max={SEO_DESCRIPTION_MAX} soft={160} />
        </div>
        <Textarea
          id={`${idPrefix}-seo-description`}
          className="mt-1.5"
          rows={3}
          maxLength={SEO_DESCRIPTION_MAX}
          placeholder={fallbackDescription}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
        />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">How a shared link looks</p>
        <div className="mt-1.5 max-w-sm overflow-hidden rounded-xl border bg-muted/30">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="aspect-[1.91/1] w-full bg-muted object-cover" />
          ) : (
            <div className="flex aspect-[1.91/1] items-center justify-center bg-muted text-xs text-muted-foreground">
              No photo
            </div>
          )}
          <div className="p-3">
            <p className="truncate text-[11px] tracking-wide text-muted-foreground uppercase">{domain}</p>
            <p className={cn("mt-0.5 line-clamp-2 text-sm font-semibold break-words", !title.trim() && "text-foreground/80")}>
              {shownTitle}
            </p>
            {shownDescription && (
              <p className="mt-0.5 line-clamp-2 text-xs break-words text-muted-foreground">{shownDescription}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Counter({ value, max, soft }: { value: string; max: number; soft: number }) {
  const n = value.trim().length;
  if (n === 0) return null;
  return (
    <span className={cn("text-xs tabular-nums", n > soft ? "text-amber-600" : "text-muted-foreground")}>
      {n}/{n > soft ? max : soft}
    </span>
  );
}
