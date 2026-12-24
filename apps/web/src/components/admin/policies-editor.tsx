"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateTenantPolicies } from "@/lib/api";
import { getCanonicalUrl } from "@/lib/canonical";
import { POLICIES, type PolicyKind } from "@/lib/policies";
import type { Tenant } from "@/lib/types";

// Configure pages → Policies: one card per page. Each saves on its own, so
// writing the delivery page doesn't wait on the others.
export function PoliciesEditor({ tenant }: { tenant: Tenant }) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        Each policy you write gets its own page on your storefront, linked at
        the bottom of every page. Leave one blank and there&apos;s no page for
        it. Until you write a privacy policy, the Privacy link shows
        Selltns&apos; policy.
      </p>
      {POLICIES.map((p) => (
        <PolicyCard key={p.kind} tenant={tenant} kind={p.kind} />
      ))}
    </div>
  );
}

function PolicyCard({ tenant, kind }: { tenant: Tenant; kind: PolicyKind }) {
  const router = useRouter();
  const meta = POLICIES.find((p) => p.kind === kind)!;
  const saved = tenant.policies?.[kind] ?? "";
  const [value, setValue] = useState(saved);
  const [saving, setSaving] = useState(false);
  const dirty = value.trim() !== saved.trim();
  const url = getCanonicalUrl(tenant, `/policies/${kind}`);

  async function save() {
    setSaving(true);
    try {
      await updateTenantPolicies(tenant.id, { [kind]: value });
      toast.success(
        value.trim() ? `${meta.title} saved` : `${meta.title} page removed`,
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Couldn't save. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <Label htmlFor={`policy-${kind}`} className="text-sm font-medium">
          {meta.title}
        </Label>
        {saved.trim() && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            View page
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{meta.hint}</p>
      <Textarea
        id={`policy-${kind}`}
        className="mt-3 min-h-40"
        rows={8}
        maxLength={20000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Write it in your own words. A line on its own becomes a heading."
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={save} disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        {!value.trim() && (
          <Button variant="outline" onClick={() => setValue(meta.starter)}>
            Start from an example
          </Button>
        )}
      </div>
      {value === meta.starter && (
        <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
          This is an example. Change it to match how your shop really works
          before saving.
        </p>
      )}
    </Card>
  );
}
