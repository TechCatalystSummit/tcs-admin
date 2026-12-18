import { apiFetch } from "@/shared/lib/api/client";
import { useQuery } from "@tanstack/react-query";
import type { ContentReport, PendingOpportunity, PendingReview } from "../types";

export const moderationKeys = {
  all: ["moderation"] as const,
  opportunities: () => [...moderationKeys.all, "opportunities"] as const,
  reviews: () => [...moderationKeys.all, "reviews"] as const,
  reports: () => [...moderationKeys.all, "reports"] as const,
};

export function usePendingOpportunities() {
  return useQuery({
    queryKey: moderationKeys.opportunities(),
    queryFn: async () =>
      (await apiFetch<PendingOpportunity[]>("/api/opportunities/admin/pending")).data,
  });
}

export function usePendingReviews() {
  return useQuery({
    queryKey: moderationKeys.reviews(),
    queryFn: async () =>
      (await apiFetch<PendingReview[]>("/api/tech-trust/admin/pending-reviews")).data,
  });
}

export function useOpenReports() {
  return useQuery({
    queryKey: moderationKeys.reports(),
    queryFn: async () =>
      (await apiFetch<ContentReport[]>("/api/moderation/reports", { params: { status: "open" } })).data,
  });
}
