"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
}

export interface DataTableRowAction<T> {
  label: string;
  onClick: (row: T) => void;
  destructive?: boolean;
  icon?: ReactNode;
}

export interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/**
 * Compact pagination bar with `tabular-nums` page counter.
 */
export function PaginationBar({
  page,
  totalPages,
  totalItems,
  onPageChange,
  className,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[#E4E4E7] px-4 py-3 text-xs text-[#71717A] dark:border-zinc-800 dark:text-zinc-400",
        className,
      )}
    >
      <span className="tabular-nums">
        Halaman <strong className="font-semibold text-[#09090B] dark:text-zinc-100">{page}</strong>{" "}
        dari {safeTotalPages}
        {totalItems !== undefined ? ` · ${totalItems.toLocaleString("id-ID")} data` : ""}
      </span>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  /** Optional row overflow menu actions */
  rowActions?: (row: T) => DataTableRowAction<T>[];
  /** Optional row click handler */
  onRowClick?: (row: T) => void;
  /** Custom empty state when data is empty */
  emptyState?: ReactNode;
  /** Optional pagination props */
  pagination?: PaginationBarProps;
  className?: string;
}

/**
 * Typed data table wrapping `@/components/ui/table` with specular neutral framing, empty state, row actions, and pagination.
 */
export function DataTable<T>({
  data,
  columns,
  getRowKey,
  rowActions,
  onRowClick,
  emptyState,
  pagination,
  className,
}: DataTableProps<T>) {
  const hasActions = Boolean(rowActions);

  return (
    <div
      className={cn(
        "border-specular-neutral overflow-hidden rounded-xl bg-white shadow-xs dark:bg-zinc-900",
        className,
      )}
    >
      {data.length === 0 ? (
        <div className="p-6">
          {emptyState ?? (
            <p className="py-6 text-center text-sm text-[#71717A] dark:text-zinc-400">
              Tidak ada data untuk ditampilkan.
            </p>
          )}
        </div>
      ) : (
        <Table>
          <TableHeader className="bg-[#FAFAFA] dark:bg-zinc-950/60">
            <TableRow className="hover:bg-transparent">
              {columns.map((col) => (
                <TableHead
                  key={col.id}
                  className={cn(
                    "px-4 py-3 text-[11.5px] font-semibold tracking-wide text-[#71717A] uppercase dark:text-zinc-400",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </TableHead>
              ))}
              {hasActions && <TableHead className="w-12 px-3 py-3 text-right" />}
            </TableRow>
          </TableHeader>

          <TableBody>
            {data.map((row, idx) => {
              const actions = rowActions ? rowActions(row) : [];
              return (
                <TableRow
                  key={getRowKey(row, idx)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(onRowClick && "cursor-pointer")}
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.id}
                      className={cn(
                        "px-4 py-3 text-[13px] text-[#09090B] dark:text-zinc-100",
                        col.align === "right" && "text-right tabular-nums",
                        col.align === "center" && "text-center",
                        col.className,
                      )}
                    >
                      {col.cell(row)}
                    </TableCell>
                  ))}

                  {hasActions && (
                    <TableCell
                      className="px-3 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {actions.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Aksi baris"
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {actions.map((action) => (
                              <DropdownMenuItem
                                key={action.label}
                                onClick={() => action.onClick(row)}
                                className={cn(
                                  action.destructive && "text-rose-600 focus:text-rose-600",
                                )}
                              >
                                {action.icon && <span className="mr-2">{action.icon}</span>}
                                {action.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {pagination && <PaginationBar {...pagination} />}
    </div>
  );
}
