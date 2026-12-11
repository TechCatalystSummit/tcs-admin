import { TIERS } from "@/core/constants/tiers";
import { apiFetch } from "@/shared/lib/api/client";
import { showMutationError } from "@/shared/lib/api/handleApiError";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface ApiMembershipTier {
  id: string;
  name: string;
  annualPrice: number;
  maxIntros?: number | null;
  dinnerCredits?: number;
  hasDealRoom?: boolean;
  hasConcierge?: boolean;
  hasSponsorVisibility?: boolean;
  features?: string[];
  sortOrder?: number;
  isAvailable?: boolean;
}

export interface TierPricingRow {
  /** Tier name (community, member, …). */
  id: string;
  /** DB uuid; null for static fallback rows. */
  tierId: string | null;
  label: string;
  /** Whole dollars per year. */
  annual: number;
  available: boolean;
  features: string[];
}

export const tierKeys = {
  all: ["membership-tiers"] as const,
};

function mapApiTier(t: ApiMembershipTier): TierPricingRow {
  const featureList = t.features?.length
    ? t.features
    : [
        t.maxIntros ? `${t.maxIntros} intros` : null,
        t.dinnerCredits ? `${t.dinnerCredits} dinner credits` : null,
        t.hasConcierge ? "Concierge" : null,
        t.hasDealRoom ? "Deal room" : null,
        t.hasSponsorVisibility ? "Sponsor visibility" : null,
      ].filter(Boolean) as string[];

  const staticTier = TIERS.find((s) => s.id === t.name);

  return {
    id: t.name,
    tierId: t.id,
    label: staticTier?.label ?? t.name,
    annual: (t.annualPrice ?? 0) / 100,
    available: t.isAvailable ?? true,
    features: featureList.length > 0 ? featureList : [...(staticTier?.features ?? [])],
  };
}

function staticTierRows(): TierPricingRow[] {
  return TIERS.map((t) => ({
    id: t.id,
    tierId: null,
    label: t.label,
    annual: t.annualPrice,
    available: t.available,
    features: [...t.features],
  }));
}

export function useMembershipTiers() {
  return useQuery({
    queryKey: tierKeys.all,
    queryFn: async () => {
      try {
        const { data } = await apiFetch<ApiMembershipTier[]>("/api/membership/tiers");
        if (!data?.length) return { rows: staticTierRows(), fromApi: false, apiFailed: false };
        return {
          rows: [...data]
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
            .map(mapApiTier),
          fromApi: true,
          apiFailed: false,
        };
      } catch (error) {
        return { rows: staticTierRows(), fromApi: false, apiFailed: true, error };
      }
    },
  });
}

/** Open or close a tier for sale in the app (price itself lives in Stripe). */
export function useSetTierAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ tierId, isAvailable }: { tierId: string; isAvailable: boolean }) => {
      await apiFetch(`/api/membership/tiers/${tierId}`, { method: "PATCH", body: { isAvailable } });
    },
    onSuccess: (_data, { isAvailable }) => {
      void qc.invalidateQueries({ queryKey: tierKeys.all });
      toast.success(isAvailable ? "Tier opened for sale" : "Tier set to Coming soon");
    },
    onError: showMutationError,
  });
}
