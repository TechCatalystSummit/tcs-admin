import { describe, expect, it, vi, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/handlers";
import { renderHookWithClient, waitFor } from "@/test/test-utils";
import { resolveRecipients, useSentBroadcasts } from "./queries";
import { useSendBroadcast } from "./mutations";

vi.mock("@/features/auth/api/session", () => ({
  getAccessToken: vi.fn().mockResolvedValue("test-token"),
}));

const API = "http://localhost:4000";

describe("notifications", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
  });

  it("loads broadcast history", async () => {
    const { result } = await renderHookWithClient(() => useSentBroadcasts());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.[0]).toMatchObject({ title: "Doors open", recipientCount: 4 });
  });

  it("walks every attendee page and skips cancelled RSVPs", async () => {
    const pages: Record<string, unknown[]> = {
      "1": Array.from({ length: 100 }, (_, i) => ({ status: "confirmed", user: { id: `u${i}` } })),
      "2": [
        { status: "waitlisted", user: { id: "w1" } },
        { status: "cancelled", user: { id: "c1" } },
      ],
    };
    server.use(
      http.get(`${API}/api/events/e1/attendees`, ({ request }) => {
        const page = new URL(request.url).searchParams.get("page") ?? "1";
        return HttpResponse.json({ success: true, data: pages[page] ?? [], meta: { page: Number(page), perPage: 100, total: 102 } });
      }),
    );
    const ids = await resolveRecipients("event", "e1");
    expect(ids).toHaveLength(101);
    expect(ids).toContain("w1");
    expect(ids).not.toContain("c1");
  });

  it("sends to everyone only when no audience list is given", async () => {
    expect(await resolveRecipients("all", "")).toBeUndefined();
  });

  it("refuses an empty audience instead of letting the API send to everyone", async () => {
    const sent = vi.fn();
    server.use(
      http.post(`${API}/api/notifications/send`, () => {
        sent();
        return HttpResponse.json({ success: true, data: { created: 99 } }, { status: 201 });
      }),
    );
    const { result } = await renderHookWithClient(() => useSendBroadcast());
    await expect(result.current.mutateAsync({ userIds: [], title: "Hi", body: "x" })).rejects.toThrow(/Nobody/);
    expect(sent).not.toHaveBeenCalled();
  });
});
