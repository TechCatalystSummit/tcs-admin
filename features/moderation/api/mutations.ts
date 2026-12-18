import { apiFetch } from "@/shared/lib/api/client";
import { showMutationError } from "@/shared/lib/api/handleApiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ModerationKind } from "../types";
import { moderationKeys } from "./queries";

const PATHS: Record<ModerationKind, { approve: (id: string) => string; reject: (id: string) => string; noun: string; approved: string }> = {
  opportunity: {
    approve: (id) => `/api/opportunities/${id}/approve`,
    reject: (id) => `/api/opportunities/${id}/reject`,
    noun: "Opportunity",
    approved: "approved",
  },
  review: {
    approve: (id) => `/api/tech-trust/admin/reviews/${id}/publish`,
    reject: (id) => `/api/tech-trust/admin/reviews/${id}/reject`,
    noun: "Review",
    approved: "published",
  },
};

/** Approve/publish, or reject with a required note shown to the author. */
export function useModerate(kind: ModerationKind) {
  const qc = useQueryClient();
  const p = PATHS[kind];
  return useMutation({
    mutationFn: async ({ id, adminNote }: { id: string; adminNote?: string }) => {
      if (adminNote === undefined) {
        await apiFetch(p.approve(id), { method: "POST", body: {} });
      } else {
        await apiFetch(p.reject(id), { method: "POST", body: { adminNote } });
      }
    },
    onSuccess: (_d, { adminNote }) => {
      void qc.invalidateQueries({ queryKey: moderationKeys.all });
      toast.success(`${p.noun} ${adminNote === undefined ? p.approved : "rejected"}`);
    },
    onError: showMutationError,
  });
}

export type ReportAction = "dismiss" | "remove" | "suspend";

/**
 * dismiss: close the report. remove: take the content down (API settles every report on it).
 * suspend: block the author's account, then mark the report actioned.
 */
export function useReportAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, action, authorId }: { id: string; action: ReportAction; authorId?: string | null }) => {
      if (action === "suspend") {
        if (!authorId) throw new Error("This report has no author to suspend.");
        await apiFetch(`/api/members/${authorId}`, { method: "PATCH", body: { suspended: true } });
      }
      await apiFetch(`/api/moderation/reports/${id}`, {
        method: "PATCH",
        body: action === "dismiss" ? { status: "dismissed" } : { status: "actioned", removeContent: action === "remove" },
      });
    },
    onSuccess: (_d, { action }) => {
      void qc.invalidateQueries({ queryKey: moderationKeys.all });
      void qc.invalidateQueries({ queryKey: ["members"] });
      toast.success(
        action === "dismiss" ? "Report dismissed" : action === "remove" ? "Content removed" : "Member suspended",
      );
    },
    onError: showMutationError,
  });
}
