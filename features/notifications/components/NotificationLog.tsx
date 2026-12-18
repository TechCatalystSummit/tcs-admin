"use client";

import { DataTable } from "@/shared/components/data-display/DataTable";
import { QueryBoundary } from "@/shared/components/data-display/QueryBoundary";
import { formatDateTime, formatPercent } from "@/shared/utils/formatters";
import { type ColumnDef } from "@tanstack/react-table";
import { useSentBroadcasts } from "../api/queries";
import type { Broadcast } from "../types";

const columns: ColumnDef<Broadcast>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div className="max-w-md">
        <p className="font-medium">{row.original.title}</p>
        {row.original.body && <p className="text-xs text-muted line-clamp-2">{row.original.body}</p>}
      </div>
    ),
  },
  { accessorKey: "actionUrl", header: "Link", cell: ({ row }) => row.original.actionUrl ?? "—" },
  { accessorKey: "sentAt", header: "Sent At", cell: ({ row }) => formatDateTime(row.original.sentAt) },
  { accessorKey: "recipientCount", header: "Recipients" },
  {
    id: "readRate",
    header: "Read in app",
    accessorFn: (b) => b.readCount / b.recipientCount,
    cell: ({ row }) => formatPercent(row.original.readCount / row.original.recipientCount),
  },
];

export function NotificationLog() {
  const { data, isLoading, isError, error, refetch } = useSentBroadcasts();
  return (
    <QueryBoundary
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && !isError && (data ?? []).length === 0}
      emptyTitle="Nothing sent yet"
      emptyDescription="Broadcasts you send appear here."
    >
      <DataTable columns={columns} data={data ?? []} pageSize={10} />
    </QueryBoundary>
  );
}
