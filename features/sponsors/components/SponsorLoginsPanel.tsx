"use client";

import { QueryErrorState } from "@/shared/components/data-display/QueryErrorState";
import { Button } from "@/shared/components/ui/Button";
import { Card, CardContent } from "@/shared/components/ui/Card";
import { Input } from "@/shared/components/ui/Input";
import { Spinner } from "@/shared/components/ui/SectionLabel";
import { formatDate } from "@/shared/utils/formatters";
import { useState } from "react";
import { useCreateSponsorLogin, useRemoveSponsorLogin } from "../api/mutations";
import { useSponsorLogins } from "../api/queries";

const ACCESS = {
  admin: { label: "Full access", help: "Sees leads and analytics, and can send pitch decks." },
  viewer: { label: "View only", help: "Sees leads and analytics; can't send anything." },
} as const;
type Access = keyof typeof ACCESS;
const selectClass = "flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-ink";


export function SponsorLoginsPanel({ sponsorId, sponsorName }: { sponsorId: string; sponsorName: string }) {
  const logins = useSponsorLogins(sponsorId);
  const create = useCreateSponsorLogin(sponsorId);
  const remove = useRemoveSponsorLogin(sponsorId);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Access>("admin");

  const submit = () =>
    create.mutate(
      { name: name.trim(), email: email.trim(), password, role },
      {
        onSuccess: () => {
          setName("");
          setEmail("");
          setPassword("");
          setAdding(false);
        },
      },
    );

  const removeLogin = (id: string, loginName: string) => {
    if (!window.confirm(`Remove ${loginName}'s access to the ${sponsorName} portal? Their account will be suspended.`)) return;
    remove.mutate({ id, name: loginName });
  };

  return (
    <Card className="mb-6">
      <CardContent className="space-y-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">People at {sponsorName} who sign in to the sponsor portal in the app.</p>
          {!adding && (
            <Button size="sm" onClick={() => setAdding(true)}>
              Add login
            </Button>
          )}
        </div>

        {adding && (
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Full name" value={name} maxLength={200} onChange={(e) => setName(e.target.value)} />
              <Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input
                label="Temporary password (8+ characters)"
                type="password"
                autoComplete="new-password"
                value={password}
                maxLength={72}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="space-y-1.5">
                <label htmlFor="sponsor-login-access" className="text-xs font-medium text-ink2">Access</label>
                <select
                  id="sponsor-login-access"
                  className={selectClass}
                  value={role}
                  onChange={(e) => setRole(e.target.value as Access)}
                >
                  {(Object.keys(ACCESS) as Access[]).map((r) => (
                    <option key={r} value={r}>{ACCESS[r].label}</option>
                  ))}
                </select>
                <p className="text-xs text-muted">{ACCESS[role].help}</p>
              </div>
            </div>
            <p className="text-xs text-muted">
              Use an email that isn&rsquo;t already a member account. Share the password privately; they can change it
              with &ldquo;Forgot password&rdquo; in the app.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
              <Button
                disabled={!name.trim() || !email.includes("@") || password.length < 8 || create.isPending}
                onClick={submit}
              >
                Create login
              </Button>
            </div>
          </div>
        )}

        {logins.isLoading ? (
          <div className="flex justify-center py-4">
            <Spinner className="h-5 w-5" />
          </div>
        ) : logins.isError ? (
          <QueryErrorState error={logins.error} onRetry={() => void logins.refetch()} title="Couldn't load logins" />
        ) : !logins.data?.length ? (
          <p className="text-sm text-muted">No portal logins yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {logins.data.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    {l.name} <span className="ml-1 text-xs text-hint">{ACCESS[l.role]?.label ?? l.role}</span>
                  </p>
                  <p className="truncate text-muted">{l.email} · added {formatDate(l.createdAt)}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={remove.isPending}
                  onClick={() => removeLogin(l.id, l.name)}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
