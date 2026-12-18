"use client";

import { TIERS } from "@/core/constants/tiers";
import { useAdminEvents } from "@/features/events/api/queries";
import { useMembersList } from "@/features/members/api/queries";
import { cn } from "@/shared/utils/cn";
import { formatDate } from "@/shared/utils/formatters";
import type { NotificationAudience } from "../types";
import { AUDIENCE_LABELS } from "../types";

interface AudienceSelectorProps {
  audience: NotificationAudience;
  audienceDetail: string;
  onAudienceChange: (audience: NotificationAudience) => void;
  onDetailChange: (detail: string) => void;
}

const selectClass = "flex h-11 w-full rounded-xl border border-border bg-white px-4 text-sm";
const audiences: NotificationAudience[] = ["all", "tier", "event", "member"];

export function AudienceSelector({
  audience,
  audienceDetail,
  onAudienceChange,
  onDetailChange,
}: AudienceSelectorProps) {
  const events = useAdminEvents();
  // shortcut: picker lists the newest 200 members (API max per page); add search if that runs out.
  const members = useMembersList({ perPage: 200 });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-ink2 mb-2">Target Audience</p>
        <div className="grid grid-cols-2 gap-2">
          {audiences.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={audience === a}
              onClick={() => {
                onAudienceChange(a);
                onDetailChange("");
              }}
              className={cn(
                "rounded-xl border px-4 py-3 text-sm font-medium text-left transition-colors",
                audience === a
                  ? "border-blue1 bg-blue-l text-blue1"
                  : "border-border bg-white text-muted hover:bg-surf",
              )}
            >
              {AUDIENCE_LABELS[a]}
            </button>
          ))}
        </div>
      </div>

      {audience === "tier" && (
        <div className="space-y-1.5">
          <label htmlFor="audience-tier" className="text-xs font-medium text-ink2">Tier</label>
          <select id="audience-tier" className={selectClass} value={audienceDetail} onChange={(e) => onDetailChange(e.target.value)}>
            <option value="">Choose tier...</option>
            {TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>{tier.label}</option>
            ))}
          </select>
        </div>
      )}

      {audience === "event" && (
        <div className="space-y-1.5">
          <label htmlFor="audience-event" className="text-xs font-medium text-ink2">
            Event (everyone with a confirmed or waitlisted RSVP)
          </label>
          <select id="audience-event" className={selectClass} value={audienceDetail} onChange={(e) => onDetailChange(e.target.value)}>
            <option value="">{events.isLoading ? "Loading events..." : "Choose event..."}</option>
            {(events.data?.events ?? []).map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} · {formatDate(ev.startDate)}
              </option>
            ))}
          </select>
        </div>
      )}

      {audience === "member" && (
        <div className="space-y-1.5">
          <label htmlFor="audience-member" className="text-xs font-medium text-ink2">Member</label>
          <select id="audience-member" className={selectClass} value={audienceDetail} onChange={(e) => onDetailChange(e.target.value)}>
            <option value="">{members.isLoading ? "Loading members..." : "Choose member..."}</option>
            {(members.data?.members ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}{m.company ? ` · ${m.company}` : ""}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
