import { describe, expect, it, vi, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/handlers";
import { renderHookWithClient, waitFor } from "@/test/test-utils";
import { useStaffList } from "./queries";
import { useCreateStaff, useSetRole } from "./mutations";

vi.mock("@/features/auth/api/session", () => ({
  getAccessToken: vi.fn().mockResolvedValue("test-token"),
}));

const API = "http://localhost:4000";

describe("staff", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_API_URL", API));

  it("lists staff accounts", async () => {
    server.use(
      http.get(`${API}/api/admins`, () =>
        HttpResponse.json({ success: true, data: [{ id: "a1", name: "Door Dana", email: "d@x.dev", role: "admin" }], meta: { page: 1, perPage: 100, total: 1 } }),
      ),
    );
    const { result } = await renderHookWithClient(() => useStaffList());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.[0]?.role).toBe("admin");
  });

  it("creates an account and removes access by making it a member", async () => {
    const calls: { method: string; url: string; body: unknown }[] = [];
    const record = async ({ request }: { request: Request }) => {
      calls.push({ method: request.method, url: new URL(request.url).pathname, body: await request.json() });
      return HttpResponse.json({ success: true, data: {} });
    };
    server.use(http.post(`${API}/api/admins`, record), http.patch(`${API}/api/members/:id`, record));

    const create = await renderHookWithClient(() => useCreateStaff());
    await create.result.current.mutateAsync({ name: "Dana", email: "d@x.dev", password: "longenough" });
    const role = await renderHookWithClient(() => useSetRole());
    await role.result.current.mutateAsync({ id: "a1", role: "member", name: "Dana" });

    expect(calls).toEqual([
      { method: "POST", url: "/api/admins", body: { name: "Dana", email: "d@x.dev", password: "longenough" } },
      { method: "PATCH", url: "/api/members/a1", body: { role: "member" } },
    ]);
  });
});
