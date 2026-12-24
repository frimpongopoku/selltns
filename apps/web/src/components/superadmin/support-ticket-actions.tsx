"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, GitBranch, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { sendSupportTicketToGithub, setSupportTicketStatus } from "@/lib/superadmin-api";
import type { SupportTicketDetail, SupportTicketStatus } from "@/lib/superadmin-types";

export function SupportTicketActions({ ticket }: { ticket: SupportTicketDetail }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(ticket.githubDraft.title);
  const [body, setBody] = useState(ticket.githubDraft.body);

  async function move(status: SupportTicketStatus) {
    setSaving(true);
    try {
      const res = await setSupportTicketStatus(ticket.id, status);
      toast.success(
        status === "done"
          ? res.notified
            ? `Marked done. We emailed ${ticket.name}.`
            : "Marked done"
          : status === "in_progress"
            ? "Moved to In progress"
            : "Reopened",
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't update this ticket.");
    } finally {
      setSaving(false);
    }
  }

  async function sendToGithub(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const issue = await sendSupportTicketToGithub(ticket.id, { title: title.trim(), body: body.trim() });
      toast.success(`Opened GitHub issue #${issue.number}`);
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't open the GitHub issue.");
    } finally {
      setSaving(false);
    }
  }

  const canSendToGithub = !ticket.githubIssueNumber && ticket.kind !== "question";

  return (
    <>
      {ticket.status === "new" && (
        <Button variant="outline" onClick={() => move("in_progress")} disabled={saving} className="gap-2">
          <Play className="h-4 w-4" />
          Start
        </Button>
      )}
      {ticket.status !== "done" ? (
        <Button onClick={() => move("done")} disabled={saving} className="gap-2">
          <Check className="h-4 w-4" />
          Mark done
        </Button>
      ) : (
        <Button variant="outline" onClick={() => move("in_progress")} disabled={saving} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Reopen
        </Button>
      )}

      {canSendToGithub && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={<Button variant="outline" disabled={saving || !ticket.githubConfigured} className="gap-2" />}
          >
            <GitBranch className="h-4 w-4" />
            {ticket.githubConfigured ? "Send to GitHub" : "GitHub not connected"}
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <form onSubmit={sendToGithub}>
              <DialogHeader>
                <DialogTitle>Send to GitHub</DialogTitle>
                <DialogDescription>
                  This opens a public issue on {ticket.githubRepo}. Take out names, phone numbers, emails and
                  order links before you send it.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 flex flex-col gap-4">
                <div>
                  <Label htmlFor="gh-title">Title</Label>
                  <Input
                    id="gh-title"
                    className="mt-1.5"
                    required
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="gh-body">Description</Label>
                  <Textarea
                    id="gh-body"
                    className="mt-1.5 max-h-[50vh] font-mono text-xs"
                    rows={10}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter className="mt-5">
                <Button type="submit" disabled={saving || !title.trim()}>
                  {saving ? "Opening…" : "Open issue"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
