import { describe, expect, it, vi, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/handlers";
import { renderHookWithClient, waitFor } from "@/test/test-utils";
import { useSponsorLogins } from "./queries";
import { useCreateSponsorLogin, useRemoveSponsorLogin } from "./mutations";

vi.mock("@/features/auth/api/session", () => ({
  getAccessToken: vi.fn().mockResolvedValue("test-token"),
}));

const API = "http://localhost:4000";

describe("sponsor portal logins", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_API_URL", API));

  it("lists a sponsor's logins", async () => {
    server.use(
      http.get(`${API}/api/sponsors/s1/users`, () =>
        HttpResponse.json({ success: true, data: [{ id: "u1", name: "Pat", email: "pat@acme.test", role: "admin", createdAt: "2026-12-18" }] }),
      ),
    );
    const { result } = await renderHookWithClient(() => useSponsorLogins("s1"));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.[0]?.email).toBe("pat@acme.test");
  });

  it("creates and removes a login", async () => {
    const calls: { method: string; url: string; body?: unknown }[] = [];
    server.use(
      http.post(`${API}/api/sponsors/s1/users`, async ({ request }) => {
        calls.push({ method: "POST", url: new URL(request.url).pathname, body: await request.json() });
        return HttpResponse.json({ success: true, data: {} }, { status: 201 });
      }),
      http.delete(`${API}/api/sponsors/s1/users/:userId`, ({ request }) => {
        calls.push({ method: "DELETE", url: new URL(request.url).pathname });
        return HttpResponse.json({ success: true, data: { removed: true } });
      }),
    );

    const create = await renderHookWithClient(() => useCreateSponsorLogin("s1"));
    await create.result.current.mutateAsync({ name: "Pat", email: "pat@acme.test", password: "longenough", role: "viewer" });
    const remove = await renderHookWithClient(() => useRemoveSponsorLogin("s1"));
    await remove.result.current.mutateAsync({ id: "u1", name: "Pat" });

    expect(calls).toEqual([
      { method: "POST", url: "/api/sponsors/s1/users", body: { name: "Pat", email: "pat@acme.test", password: "longenough", role: "viewer" } },
      { method: "DELETE", url: "/api/sponsors/s1/users/u1" },
    ]);
  });
});
