"use client";

import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { DataTable } from "@/shared/components/data-display/DataTable";
import { QueryBoundary } from "@/shared/components/data-display/QueryBoundary";
import { EmptyState, PageHeader } from "@/shared/components/layout/PageHeader";
import { Badge } from "@/shared/components/ui/Badge";
import { Button } from "@/shared/components/ui/Button";
import { formatDate } from "@/shared/utils/formatters";
import { type ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useSetRole } from "../api/mutations";
import { useStaffList } from "../api/queries";
import { AddStaffDialog } from "../components/AddStaffDialog";
import { ROLE_HELP, ROLE_LABELS, type StaffMember, type StaffRole } from "../types";

export default function StaffPage() {
  const me = useAuthStore((s) => s.user);
  const isSuper = me?.role === "super_admin";
  const staff = useStaffList(isSuper);
  const setRole = useSetRole();
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => staff.data ?? [], [staff.data]);

  const columns = useMemo<ColumnDef<StaffMember>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}{row.original.id === me?.id && " (you)"}</p>
            <p className="text-xs text-muted">{row.original.email}</p>
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => {
          const s = row.original;
          if (s.id === me?.id) {
            return <Badge variant={s.role === "super_admin" ? "gold" : "default"}>{ROLE_LABELS[s.role]}</Badge>;
          }
          return (
            <select
              aria-label={`Role for ${s.name}`}
              className="h-9 rounded-lg border border-border bg-white px-2 text-sm"
              value={s.role}
              disabled={setRole.isPending}
              onChange={(e) => setRole.mutate({ id: s.id, role: e.target.value as StaffRole, name: s.name })}
            >
              {(Object.keys(ROLE_LABELS) as StaffRole[]).map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Added",
        cell: ({ row }) => (row.original.createdAt ? formatDate(row.original.createdAt) : "—"),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.id === me?.id ? null : (
            <Button
              size="sm"
              variant="ghost"
              disabled={setRole.isPending}
              onClick={() => {
                const s = row.original;
                // Access is removed by making the account a regular member, so its history stays intact.
                if (window.confirm(`Remove staff access for ${s.name}? Their account becomes a regular member account.`)) {
                  setRole.mutate({ id: s.id, role: "member", name: s.name });
                }
              }}
            >
              Remove access
            </Button>
          ),
      },
    ],
    [me?.id, setRole],
  );

  if (!isSuper) {
    return (
      <>
        <PageHeader title="Staff" subtitle="People who can sign in to this dashboard" />
        <EmptyState title="Super admins only" description="Ask a super admin to add or remove staff." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Staff"
        subtitle="People who can sign in to this dashboard"
        actionLabel="Add staff"
        onAction={() => setAdding(true)}
      />
      <ul className="mb-6 space-y-1 text-xs text-muted">
        {(Object.keys(ROLE_LABELS) as StaffRole[]).map((r) => (
          <li key={r}>
            <span className="font-semibold text-ink2">{ROLE_LABELS[r]}:</span> {ROLE_HELP[r]}
          </li>
        ))}
      </ul>
      <QueryBoundary
        isLoading={staff.isLoading}
        isError={staff.isError}
        error={staff.error}
        onRetry={() => void staff.refetch()}
      >
        <DataTable columns={columns} data={list} pageSize={25} />
      </QueryBoundary>
      <AddStaffDialog open={adding} onClose={() => setAdding(false)} staffIds={new Set(list.map((s) => s.id))} />
    </>
  );
}
