"use client";

import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { formatDate } from "@/shared/utils/formatters";
import { useReportAction, type ReportAction } from "../api/mutations";
import type { ContentReport } from "../types";

const TARGET_LABELS: Record<ContentReport["targetType"], string> = {
  user: "Member profile",
  message: "Chat message",
  council_post: "Council post",
  opportunity: "Opportunity",
  review: "Tech review",
};

const CONFIRM: Record<Exclude<ReportAction, "dismiss">, (r: ContentReport) => string> = {
  remove: (r) => `Remove this ${TARGET_LABELS[r.targetType].toLowerCase()}? Messages and posts are deleted for good.`,
  suspend: (r) => `Suspend ${r.target.authorName ?? "this member"}? They are signed out of the app until reactivated in Members.`,
};

export function ReportCard({ report }: { report: ContentReport }) {
  const act = useReportAction();
  const { target } = report;
  const run = (action: ReportAction) => {
    if (action !== "dismiss" && !window.confirm(CONFIRM[action](report))) return;
    act.mutate({ id: report.id, action, authorId: target.authorId });
  };
  const alreadySuspended = target.status === "suspended";

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-ink">{TARGET_LABELS[report.targetType]}</p>
            <p className="text-xs text-muted">
              {report.targetType === "user" ? "Member" : "By"} {target.authorName ?? "unknown"}
              {target.status && ` · ${target.status}`}
            </p>
          </div>
          <Badge className="capitalize">{report.reason}</Badge>
        </div>

        <blockquote className="rounded-xl bg-surf px-3 py-2 text-sm text-ink2 whitespace-pre-line line-clamp-6">
          {target.exists ? target.text ?? "(no text)" : "Content no longer exists."}
        </blockquote>

        {report.details && (
          <p className="text-sm text-ink2">
            <span className="text-xs font-semibold text-muted">Reporter says: </span>
            {report.details}
          </p>
        )}
        <p className="text-[10px] text-hint">
          Reported by {report.reporter?.name ?? "a member"} on {formatDate(report.createdAt)}
        </p>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => run("dismiss")}>
            Dismiss
          </Button>
          {report.targetType !== "user" && target.exists && (
            <Button size="sm" disabled={act.isPending} onClick={() => run("remove")}>
              Remove content
            </Button>
          )}
          {target.authorId && !alreadySuspended && (
            <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => run("suspend")}>
              Suspend {report.targetType === "user" ? "member" : "author"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
