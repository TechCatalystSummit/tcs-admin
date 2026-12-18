import { apiFetch } from "@/shared/lib/api/client";
import { useQuery } from "@tanstack/react-query";
import { mapApiSponsor } from "./mappers";
import type { ApiSponsor } from "./mappers";

export const sponsorKeys = {
  all: ["sponsors"] as const,
  list: (params?: Record<string, string>) => [...sponsorKeys.all, "list", params] as const,
  detail: (id: string) => [...sponsorKeys.all, "detail", id] as const,
  offers: (id: string) => [...sponsorKeys.all, "offers", id] as const,
};

export function useSponsorsList(params?: { industry?: string }) {
  return useQuery({
    queryKey: sponsorKeys.list(params),
    queryFn: async () => {
      const { data, meta } = await apiFetch<ApiSponsor[]>("/api/sponsors", {
        params: { page: 1, perPage: 100, industry: params?.industry },
      });
      return { sponsors: data.map(mapApiSponsor), meta };
    },
  });
}

export function useSponsor(id: string | null | undefined) {
  return useQuery({
    queryKey: sponsorKeys.detail(id ?? ""),
    queryFn: async () => {
      const { data } = await apiFetch<ApiSponsor>(`/api/sponsors/${id}`);
      return mapApiSponsor(data);
    },
    enabled: Boolean(id),
  });
}

interface ApiSponsorOffer {
  id: string;
  title: string;
  description?: string | null;
  perk?: string | null;
  isActive?: boolean;
  expiresAt?: string | null;
}

export function useSponsorOffers(id: string | null | undefined) {
  return useQuery({
    queryKey: sponsorKeys.offers(id ?? ""),
    queryFn: async () => {
      const { data } = await apiFetch<ApiSponsorOffer[]>(`/api/sponsors/${id}/offers`);
      return data.map((o) => ({
        id: o.id,
        title: o.title,
        description: o.description ?? "",
        perk: o.perk ?? "",
        active: o.isActive !== false,
        expiresAt: o.expiresAt ?? undefined,
      }));
    },
    enabled: Boolean(id),
  });
}

export type SponsorLogin = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "viewer";
  createdAt: string;
};

/** Sponsor portal logins (GET /api/sponsors/:id/users). */
export function useSponsorLogins(sponsorId: string) {
  return useQuery({
    queryKey: [...sponsorKeys.detail(sponsorId), "logins"],
    queryFn: async () => (await apiFetch<SponsorLogin[]>(`/api/sponsors/${sponsorId}/users`)).data,
  });
}
