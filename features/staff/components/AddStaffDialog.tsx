"use client";

import { useMembersList } from "@/features/members/api/queries";
import { Button } from "@/shared/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/Dialog";
import { Input } from "@/shared/components/ui/Input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useState } from "react";
import { useCreateStaff, useSetRole } from "../api/mutations";
import { ROLE_HELP, ROLE_LABELS, type StaffRole } from "../types";

const selectClass = "flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-ink";

export function AddStaffDialog({
  open,
  onClose,
  staffIds,
}: {
  open: boolean;
  onClose: () => void;
  staffIds: Set<string>;
}) {
  const create = useCreateStaff();
  const setRole = useSetRole();
  const members = useMembersList({ perPage: 200 });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [memberId, setMemberId] = useState("");
  const [role, setRoleValue] = useState<StaffRole>("admin");

  const candidates = (members.data?.members ?? []).filter((m) => !staffIds.has(m.id));
  const picked = candidates.find((m) => m.id === memberId);

  const createAccount = () =>
    create.mutate(
      { name: name.trim(), email: email.trim(), password },
      {
        onSuccess: () => {
          setName("");
          setEmail("");
          setPassword("");
          onClose();
        },
      },
    );

  const promote = () => {
    if (!picked) return;
    setRole.mutate(
      { id: picked.id, role, name: picked.name },
      {
        onSuccess: () => {
          setMemberId("");
          onClose();
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add staff</DialogTitle>
          <DialogDescription>Staff sign in to this dashboard and to the app with their email.</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="new">
          <TabsList>
            <TabsTrigger value="new">New account</TabsTrigger>
            <TabsTrigger value="existing">Existing account</TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="space-y-4">
            <Input label="Full name" value={name} maxLength={200} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input
              label="Temporary password (8+ characters)"
              type="password"
              autoComplete="new-password"
              value={password}
              maxLength={128}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-xs text-muted">
              New accounts get the Staff role. Share the password privately; they can change it with
              &ldquo;Forgot password&rdquo; on the sign-in page.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button
                disabled={!name.trim() || !email.includes("@") || password.length < 8 || create.isPending}
                onClick={createAccount}
              >
                Create staff account
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="existing" className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="staff-member" className="text-xs font-medium text-ink2">Account</label>
              <select id="staff-member" className={selectClass} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                <option value="">{members.isLoading ? "Loading..." : "Choose a member..."}</option>
                {candidates.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}{m.email ? ` · ${m.email}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="staff-role" className="text-xs font-medium text-ink2">Role</label>
              <select id="staff-role" className={selectClass} value={role} onChange={(e) => setRoleValue(e.target.value as StaffRole)}>
                {(Object.keys(ROLE_LABELS) as StaffRole[]).map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
              <p className="text-xs text-muted">{ROLE_HELP[role]}</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button disabled={!picked || setRole.isPending} onClick={promote}>
                Give staff access
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
