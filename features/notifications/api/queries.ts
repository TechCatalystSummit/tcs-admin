import { apiFetch } from "@/shared/lib/api/client";
import type { PaginationMeta } from "@/shared/lib/api/types";
import { useQuery } from "@tanstack/react-query";
import type { Broadcast, NotificationAudience } from "../types";

export const notificationKeys = {
  all: ["notifications"] as const,
  sent: () => [...notificationKeys.all, "sent"] as const,
};

export function useSentBroadcasts() {
  return useQuery({
    queryKey: notificationKeys.sent(),
    queryFn: async () => (await apiFetch<Broadcast[]>("/api/notifications/admin/sent")).data,
  });
}

/** Walks every page of an admin list and keeps the ids `pick` returns. */
async function collectIds<T>(
  path: string,
  params: Record<string, string>,
  pick: (row: T) => string | null,
): Promise<string[]> {
  const ids = new Set<string>();
  const perPage = 100;
  for (let page = 1; ; page++) {
    const res = await apiFetch<T[]>(path, { params: { ...params, page, perPage } });
    const data = res.data;
    const meta = res.meta as PaginationMeta | undefined;
    for (const row of data) {
      const id = pick(row);
      if (id) ids.add(id);
    }
    if (!meta || data.length === 0 || page * perPage >= meta.total) break;
  }
  return [...ids];
}

/** User ids for a targeted audience; `undefined` for "all" (the API sends to every approved member). */
export async function resolveRecipients(
  audience: NotificationAudience,
  detail: string,
): Promise<string[] | undefined> {
  switch (audience) {
    case "all":
      return undefined;
    case "member":
      return [detail];
    case "tier":
      return collectIds<{ id: string }>(
        "/api/members/admin",
        { status: "approved", tier: detail },
        (m) => m.id,
      );
    case "event":
      return collectIds<{ status: string; user: { id: string } }>(
        `/api/events/${detail}/attendees`,
        {},
        (a) => (a.status.startsWith("cancel") ? null : a.user.id),
      );
  }
}
