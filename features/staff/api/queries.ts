import { apiFetch } from "@/shared/lib/api/client";
import { useQuery } from "@tanstack/react-query";
import type { StaffMember } from "../types";

export const staffKeys = {
  all: ["staff"] as const,
};

/** Super admins only (GET /api/admins). */
export function useStaffList(enabled = true) {
  return useQuery({
    queryKey: staffKeys.all,
    // shortcut: first 100 staff accounts (API page max); page through if the team outgrows it.
    queryFn: async () =>
      (await apiFetch<StaffMember[]>("/api/admins", { params: { page: 1, perPage: 100 } })).data,
    enabled,
  });
}
