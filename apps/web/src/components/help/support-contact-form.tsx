"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bug, HelpCircle, Lightbulb, Send, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitSupportMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

type Kind = "bug" | "suggestion" | "question";

const KINDS: { id: Kind; label: string; icon: LucideIcon; placeholder: string }[] = [
  {
    id: "bug",
    label: "Something's broken",
    icon: Bug,
    placeholder: "What you were trying to do, what happened instead, and the order or tracking link if it's about an order.",
  },
  {
    id: "suggestion",
    label: "I have an idea",
    icon: Lightbulb,
    placeholder: "What would make Selltns better for you? What would you use it for?",
  },
  {
    id: "question",
    label: "A question",
    icon: HelpCircle,
    placeholder: "What would you like to know?",
  },
];

export function SupportContactForm({
  tenantId,
  audience = "platform",
  defaultKind = "question",
  defaultName = "",
  defaultEmail = "",
}: {
  tenantId?: string;
  audience?: "platform" | "biibisoft";
  defaultKind?: Kind;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [renderedAt] = useState(() => Date.now());
  const showKinds = audience === "platform";
  const current = KINDS.find((k) => k.id === kind)!;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await submitSupportMessage({
        name,
        email,
        message,
        tenantId,
        audience,
        kind: showKinds ? kind : undefined,
        pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
        formRenderedAt: renderedAt,
      });
      setSent(true);
    } catch {
      toast.error("Couldn't send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg border bg-muted/30 p-6 text-center">
        <p className="text-sm font-medium">Thanks, we&apos;ve got it.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {kind === "question" || !showKinds
            ? `We'll get back to you at ${email}.`
            : `We'll email ${email} when it's ${kind === "bug" ? "fixed" : "done"}.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Honeypot: real users never see or fill this in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute h-0 w-0 opacity-0"
        aria-hidden="true"
        onChange={(e) => {
          if (e.target.value) setSending(true); // silently block obvious bots
        }}
      />
      {showKinds && (
        <fieldset>
          <legend className="text-sm font-medium">What is it?</legend>
          <div role="radiogroup" className="mt-1.5 grid grid-cols-1 gap-2 min-[480px]:flex min-[480px]:flex-wrap">
            {KINDS.map((k) => {
              const on = k.id === kind;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setKind(k.id)}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-[border-color,background-color] duration-150 active:scale-[0.98]",
                    on
                      ? "border-primary bg-primary/5 text-foreground"
                      : "text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                  )}
                >
                  <k.icon className={cn("h-4 w-4 shrink-0", on && "text-primary")} />
                  {k.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="support-name">Your name</Label>
          <Input
            id="support-name"
            className="mt-1.5"
            required
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="support-email">Email</Label>
          <Input
            id="support-email"
            type="email"
            className="mt-1.5"
            required
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="support-message">
          {audience === "biibisoft" ? "Message" : "Tell us more"}
        </Label>
        <Textarea
          id="support-message"
          className="mt-1.5"
          rows={5}
          required
          maxLength={5000}
          placeholder={
            audience === "biibisoft"
              ? "What would you like to tell the Biibisoft team?"
              : current.placeholder
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        {showKinds && kind !== "question" && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            We work from an open list of problems and ideas. Your name, emails and phone numbers are left out of it.
            Don&apos;t include passwords.
          </p>
        )}
      </div>
      <div>
        <Button type="submit" disabled={sending}>
          <Send className="h-4 w-4" />
          {sending ? "Sending…" : "Send"}
        </Button>
      </div>
    </form>
  );
}
