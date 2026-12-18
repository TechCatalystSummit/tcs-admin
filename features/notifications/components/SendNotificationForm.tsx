"use client";

import { Button } from "@/shared/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/Card";
import { Input } from "@/shared/components/ui/Input";
import { SectionLabel } from "@/shared/components/ui/SectionLabel";
import { Textarea } from "@/shared/components/ui/Textarea";
import { showMutationError } from "@/shared/lib/api/handleApiError";
import { useState } from "react";
import { useSendBroadcast } from "../api/mutations";
import { resolveRecipients } from "../api/queries";
import { AUDIENCE_LABELS, type NotificationAudience } from "../types";
import { AudienceSelector } from "./AudienceSelector";

export function SendNotificationForm() {
  const send = useSendBroadcast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState<NotificationAudience>("all");
  const [audienceDetail, setAudienceDetail] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [resolving, setResolving] = useState(false);

  const canSubmit =
    title.trim() && message.trim() && (audience === "all" || audienceDetail) && !resolving && !send.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setResolving(true);
    let userIds: string[] | undefined;
    try {
      userIds = await resolveRecipients(audience, audienceDetail);
    } catch (err) {
      showMutationError(err);
      return;
    } finally {
      setResolving(false);
    }
    const who = userIds ? `${userIds.length} member${userIds.length === 1 ? "" : "s"}` : "every approved member";
    // Goes out as in-app, push and email: confirm before it reaches real inboxes.
    if (!window.confirm(`Send "${title.trim()}" to ${who} (${AUDIENCE_LABELS[audience]})? Push and email go out immediately.`)) return;
    send.mutate(
      { userIds, title: title.trim(), body: message.trim(), actionUrl: actionUrl.trim() || undefined },
      {
        onSuccess: () => {
          setTitle("");
          setMessage("");
          setActionUrl("");
        },
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <SectionLabel>Send Notification</SectionLabel>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AudienceSelector
            audience={audience}
            audienceDetail={audienceDetail}
            onAudienceChange={setAudience}
            onDetailChange={setAudienceDetail}
          />
          <Input label="Title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} required />
          <Textarea label="Message" value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} rows={4} required />
          <Input
            label="App link (optional)"
            placeholder="/events/summit-2026"
            value={actionUrl}
            maxLength={500}
            onChange={(e) => setActionUrl(e.target.value)}
          />
          <p className="text-xs text-muted">Delivered in the app, by push and by email.</p>
          <Button type="submit" disabled={!canSubmit}>
            {resolving ? "Finding recipients..." : send.isPending ? "Sending..." : "Send Notification"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
