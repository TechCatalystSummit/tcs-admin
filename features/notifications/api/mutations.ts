import { apiFetch } from "@/shared/lib/api/client";
import { showMutationError } from "@/shared/lib/api/handleApiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { SendBroadcastInput } from "../types";
import { notificationKeys } from "./queries";

export function useSendBroadcast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SendBroadcastInput) => {
      // The API reads an empty userIds as "every approved member": never let an empty audience through.
      if (input.userIds && input.userIds.length === 0) {
        throw new Error("Nobody matches this audience, nothing was sent.");
      }
      const { data } = await apiFetch<{ created: number }>("/api/notifications/send", {
        method: "POST",
        // admin_message = in-app + push + email.
        body: { type: "admin_message", ...input },
      });
      return data;
    },
    onSuccess: ({ created }) => {
      void qc.invalidateQueries({ queryKey: notificationKeys.all });
      toast.success(`Sent to ${created} member${created === 1 ? "" : "s"}`);
    },
    onError: showMutationError,
  });
}
