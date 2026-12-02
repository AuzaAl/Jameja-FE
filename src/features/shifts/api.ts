import { apiGet, apiPost } from "@/lib/api-client";

export interface ShiftUserRef {
  id: number;
  name: string;
  email?: string;
}

export interface ShiftDto {
  id: number;
  outlet_id: number;
  status: "open" | "closed";
  status_label?: string;
  is_open?: boolean;
  opened_at: string;
  closed_at: string | null;
  opening_cash: number;
  expected_cash: number | null;
  counted_cash: number | null;
  cash_difference: number | null;
  difference_status?: string | null;
  difference_status_label?: string | null;
  total_sales?: number | null;
  cash_sales?: number | null;
  non_cash_sales?: number | null;
  total_refunds?: number | null;
  cash_refunds?: number | null;
  net_sales?: number | null;
  total_orders?: number | null;
  duration_minutes?: number | null;
  opening_notes: string | null;
  closing_notes: string | null;
  opened_by?: ShiftUserRef | null;
  closed_by?: ShiftUserRef | null;
}

export interface ShiftPaymentMethodRow {
  method: string;
  label: string;
  total: number;
  count: number;
}

export interface ShiftSummaryDto {
  opening_cash: number;
  expected_cash: number;
  counted_cash: number | null;
  cash_difference: number | null;
  difference_status?: string | null;
  difference_status_label?: string | null;
  total_sales: number;
  cash_sales: number;
  non_cash_sales: number;
  total_refunds: number;
  cash_refunds: number;
  net_sales: number;
  total_orders: number;
  payment_methods: ShiftPaymentMethodRow[];
}

export const shiftService = {
  /** List cashier shifts for the currently selected outlet. */
  list: (params?: { status?: "open" | "closed"; from?: string; to?: string; per_page?: number }) =>
    apiGet<ShiftDto[]>("/shifts", { params }),

  /** Active open shift in the currently selected outlet, or null if none. */
  active: () => apiGet<ShiftDto | null>("/shifts/active"),

  /** Open a new cashier shift with initial drawer cash. */
  open: (payload: { opening_cash: number; opening_notes?: string | null }) =>
    apiPost<ShiftDto, typeof payload>("/shifts/open", payload),

  /** Close an open shift and reconcile physical cash. */
  close: (
    shiftId: number,
    payload: {
      counted_cash: number;
      closing_notes?: string | null;
      cash_breakdown?: Record<string, number> | null;
      step_up_token?: string;
    },
  ) => apiPost<ShiftDto, typeof payload>(`/shifts/${shiftId}/close`, payload),

  /** Fetch detailed shift summary & payment totals. */
  report: (shiftId: number) =>
    apiGet<{ shift: ShiftDto; summary: ShiftSummaryDto }>(`/shifts/${shiftId}/report`),
};
