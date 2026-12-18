import { apiFetch } from "@/shared/lib/api/client";
import { useQuery } from "@tanstack/react-query";
import type { PendingOpportunity, PendingReview } from "../types";

export const moderationKeys = {
  all: ["moderation"] as const,
  opportunities: () => [...moderationKeys.all, "opportunities"] as const,
  reviews: () => [...moderationKeys.all, "reviews"] as const,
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
