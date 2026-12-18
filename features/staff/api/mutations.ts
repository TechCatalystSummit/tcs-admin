import { apiFetch } from "@/shared/lib/api/client";
import { showMutationError } from "@/shared/lib/api/handleApiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { staffKeys } from "./queries";

/** New sign-in with staff access (POST /api/admins). */
export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name: string; email: string; password: string }) => {
      await apiFetch("/api/admins", { method: "POST", body });
    },
    onSuccess: (_d, { name }) => {
      void qc.invalidateQueries({ queryKey: staffKeys.all });
      toast.success(`${name} can now sign in as staff`);
    },
    onError: showMutationError,
  });
}

/** Grant, change or remove staff access on any account. "member" removes access. */
export function useSetRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: "member" | "admin" | "super_admin"; name: string }) => {
      await apiFetch(`/api/members/${id}`, { method: "PATCH", body: { role } });
    },
    onSuccess: (_d, { role, name }) => {
      void qc.invalidateQueries({ queryKey: staffKeys.all });
      void qc.invalidateQueries({ queryKey: ["members"] });
      toast.success(role === "member" ? `${name} no longer has staff access` : `${name} updated`);
    },
    onError: showMutationError,
  });
}
