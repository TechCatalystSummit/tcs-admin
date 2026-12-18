export type NotificationAudience = "all" | "tier" | "event" | "member";

/** One admin broadcast, as GET /api/notifications/admin/sent rebuilds it. */
export interface Broadcast {
  title: string;
  body: string | null;
  actionUrl: string | null;
  sentAt: string;
  recipientCount: number;
  readCount: number;
}

export interface SendBroadcastInput {
  /** Omitted = every approved member (resolved by the API). */
  userIds?: string[];
  title: string;
  body: string;
  actionUrl?: string;
}

export const AUDIENCE_LABELS: Record<NotificationAudience, string> = {
  all: "All Members",
  tier: "By Tier",
  event: "By Event",
  member: "Specific Member",
};
