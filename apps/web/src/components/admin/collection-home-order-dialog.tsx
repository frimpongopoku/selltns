"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowUpDown, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getCollections, setCollectionHomeOrder } from "@/lib/api";
import type { CollectionWithProducts } from "@/lib/types";

// Collections → Arrange: the order collections appear in on the storefront
// home page. Lists them as the storefront does (placed first, then newest).
export function CollectionHomeOrderDialog({ tenantId }: { tenantId: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CollectionWithProducts[] | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setItems(null);
    try {
      setItems(await getCollections(tenantId));
    } catch {
      toast.error("Couldn't load your collections.");
      setOpen(false);
    }
  }

  function move(index: number, by: -1 | 1) {
    setItems((current) => {
      if (!current) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
  }

  async function save() {
    if (!items) return;
    setSaving(true);
    try {
      await setCollectionHomeOrder(items.map((c) => c.id));
      toast.success("Saved. Your storefront shows collections in this order.");
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the order.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load();
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="gap-1.5" />}>
        <ArrowUpDown className="h-4 w-4" />
        Arrange
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Arrange your storefront</DialogTitle>
          <DialogDescription>Collections show on your home page in this order. Put your own first.</DialogDescription>
        </DialogHeader>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          {items === null ? (
            <div className="flex justify-center py-10 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No collections yet.</p>
          ) : (
            <ol className="divide-y rounded-lg border">
              {items.map((c, i) => (
                <li key={c.id} className="flex items-center gap-2.5 p-2 text-sm">
                  <span className="w-5 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <span
                    className="size-9 shrink-0 rounded-md bg-muted bg-cover bg-center"
                    style={c.coverImage ? { backgroundImage: `url(${c.coverImage})` } : undefined}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium" title={c.title}>
                      {c.title}
                    </span>
                    {!c.isActive && <span className="text-xs text-muted-foreground">Not live, hidden from your storefront</span>}
                  </span>
                  <span className="flex shrink-0 gap-0.5">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Move ${c.title} up`}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Move ${c.title} down`}
                      disabled={i === items.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <DialogFooter>
          <Button onClick={save} disabled={saving || !items || items.length === 0}>
            {saving ? "Saving…" : "Save order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
