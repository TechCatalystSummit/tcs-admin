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
