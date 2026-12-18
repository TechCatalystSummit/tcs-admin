import { describe, expect, it, vi, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/handlers";
import { renderHookWithClient, waitFor } from "@/test/test-utils";
import { usePendingOpportunities, usePendingReviews } from "./queries";
import { useModerate, useReportAction } from "./mutations";

vi.mock("@/features/auth/api/session", () => ({
  getAccessToken: vi.fn().mockResolvedValue("test-token"),
}));

describe("moderation queues", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000");
  });

  it("loads pending opportunities and reviews", async () => {
    const opps = await renderHookWithClient(() => usePendingOpportunities());
    const reviews = await renderHookWithClient(() => usePendingReviews());
    await waitFor(() => expect(opps.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(reviews.result.current.isSuccess).toBe(true));
    expect(opps.result.current.data?.[0]?.posterProfile?.fullName).toBe("Jane Doe");
    expect(reviews.result.current.data).toEqual([]);
  });

  it("approves without a note and rejects with one", async () => {
    const calls: { url: string; body: unknown }[] = [];
    const record = async ({ request }: { request: Request }) => {
      calls.push({ url: new URL(request.url).pathname, body: await request.json() });
      return HttpResponse.json({ success: true, data: {} });
    };
    server.use(
      http.post("http://localhost:4000/api/opportunities/:id/approve", record),
      http.post("http://localhost:4000/api/tech-trust/admin/reviews/:id/reject", record),
    );

    const opp = await renderHookWithClient(() => useModerate("opportunity"));
    await opp.result.current.mutateAsync({ id: "o1" });
    const review = await renderHookWithClient(() => useModerate("review"));
    await review.result.current.mutateAsync({ id: "r1", adminNote: "Vendor self-review" });

    expect(calls).toEqual([
      { url: "/api/opportunities/o1/approve", body: {} },
      { url: "/api/tech-trust/admin/reviews/r1/reject", body: { adminNote: "Vendor self-review" } },
    ]);
  });

  it("suspends the author, then marks the report actioned without removing content", async () => {
    const calls: { url: string; body: unknown }[] = [];
    const record = async ({ request }: { request: Request }) => {
      calls.push({ url: new URL(request.url).pathname, body: await request.json() });
      return HttpResponse.json({ success: true, data: {} });
    };
    server.use(
      http.patch("http://localhost:4000/api/members/:id", record),
      http.patch("http://localhost:4000/api/moderation/reports/:id", record),
    );

    const { result } = await renderHookWithClient(() => useReportAction());
    await result.current.mutateAsync({ id: "rep1", action: "suspend", authorId: "u9" });
    await result.current.mutateAsync({ id: "rep2", action: "remove" });

    expect(calls).toEqual([
      { url: "/api/members/u9", body: { suspended: true } },
      { url: "/api/moderation/reports/rep1", body: { status: "actioned", removeContent: false } },
      { url: "/api/moderation/reports/rep2", body: { status: "actioned", removeContent: true } },
    ]);
  });
});
