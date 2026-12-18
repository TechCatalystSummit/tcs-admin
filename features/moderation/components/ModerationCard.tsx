"use client";

import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { Card, CardContent } from "@/shared/components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/Dialog";
import { Textarea } from "@/shared/components/ui/Textarea";
import { formatDate } from "@/shared/utils/formatters";
import { useState, type ReactNode } from "react";
import { useModerate } from "../api/mutations";
import type { ModerationKind } from "../types";

interface ModerationCardProps {
  kind: ModerationKind;
  id: string;
  title: string;
  badge: string;
  meta: string;
  submittedAt: string;
  children: ReactNode;
}

export function ModerationCard({ kind, id, title, badge, meta, submittedAt, children }: ModerationCardProps) {
  const moderate = useModerate(kind);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const approveLabel = kind === "review" ? "Publish" : "Approve";

  const reject = () =>
    moderate.mutate(
      { id, adminNote: note.trim() },
      { onSuccess: () => setRejecting(false) },
    );

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-ink">{title}</p>
            <p className="text-xs text-muted">{meta}</p>
          </div>
          <Badge>{badge}</Badge>
        </div>
        <div className="space-y-2 text-sm text-ink2">{children}</div>
        <p className="text-[10px] text-hint">Submitted {formatDate(submittedAt)}</p>
        <div className="flex gap-2">
          <Button size="sm" disabled={moderate.isPending} onClick={() => moderate.mutate({ id })}>
            {approveLabel}
          </Button>
          <Button size="sm" variant="outline" disabled={moderate.isPending} onClick={() => setRejecting(true)}>
            Reject
          </Button>
        </div>
      </CardContent>

      <Dialog open={rejecting} onOpenChange={setRejecting}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject &ldquo;{title}&rdquo;</DialogTitle>
            <DialogDescription>Saved with the rejection for staff; the app doesn&apos;t show it to the author.</DialogDescription>
          </DialogHeader>
          <Textarea
            label="Reason"
            placeholder="Why it can't be published"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={1000}
            rows={3}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setRejecting(false)}>
              Cancel
            </Button>
            <Button disabled={!note.trim() || moderate.isPending} onClick={reject}>
              Reject
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
