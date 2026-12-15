import { apiPost } from "@/lib/api-client";

export interface ThermalReceiptPayload {
  ticket_id: string;
  type: "receipt" | "guest_check";
  printer: {
    type: string;
    width: string;
    font_a: string;
  };
  order: {
    id: number;
    code: string;
    notes?: string | null;
    created_at: string;
    table?: { id?: number | null; code?: string | null; name?: string | null } | null;
    cashier?: { id?: number; name?: string } | null;
    subtotal: number;
    discount_amount: number;
    service_charge_percent: number;
    service_charge_amount: number;
    tax_percent: number;
    tax_amount: number;
    rounding_amount: number;
    total_amount: number;
    paid_amount?: number;
    remaining_amount?: number;
  };
  payment: {
    id: number;
    method: string;
    status_label: string;
    amount: number;
    paid_at?: string | null;
  } | null;
  items: Array<{
    id: number;
    menu_name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
    notes?: string | null;
  }>;
  generated_at: string;
}

export interface PrintReceiptResponse {
  dispatched: boolean;
  agent_enabled: boolean;
  receipts_enabled: boolean;
  document_type: "receipt" | "guest_check";
  payload: ThermalReceiptPayload;
}

export interface PrintTicketResponse {
  dispatched: boolean;
  agent_enabled: boolean;
  stations: string[];
}

export interface TestPrintAgentResponse {
  enabled: boolean;
  receipts_enabled: boolean;
  reachable: boolean;
  status_code?: number | null;
  agent_url: string;
  printer: { type: string; width: string; font_a: string };
  detail?: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function buildThermalReceiptHtml(payload: ThermalReceiptPayload): string {
  const { order, payment, items, printer } = payload;
  const widthCss = printer.width === "80mm" ? "80mm" : "58mm";
  const isGuestCheck = payload.type === "guest_check";
  const tableLabel = order.table?.code ? `Meja ${order.table.code}` : "Counter";
  const timeText = new Date(order.created_at).toLocaleString("id-ID", {
    dateStyle: "short",
    timeStyle: "short",
  });

  const itemRows = items
    .map(
      (item) => `
      <div class="row">
        <span>${item.quantity}x ${escapeHtml(item.menu_name)}</span>
        <span>${escapeHtml(formatRp(item.line_total))}</span>
      </div>
      ${item.notes ? `<div class="note">* ${escapeHtml(item.notes)}</div>` : ""}`,
    )
    .join("");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(order.code)}</title>
  <style>
    @page { size: ${widthCss} auto; margin: 4mm; }
    * { box-sizing: border-box; color: #000000 !important; background: #ffffff !important; }
    body { width: ${widthCss}; margin: 0 auto; font-family: "Courier New", monospace; font-size: 11px; line-height: 1.35; }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .sep { border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; }
    .note { font-size: 10px; padding-left: 8px; }
    .watermark { border: 1px solid #000; text-align: center; padding: 3px; font-weight: 700; margin: 6px 0; }
  </style>
</head>
<body>
  <div class="center bold">JAMEJA POS</div>
  <div class="center">${isGuestCheck ? "BILL SEMENTARA" : "STRUK PEMBAYARAN RESMI"}</div>
  <div class="sep"></div>
  <div class="row"><span>Order</span><span class="bold">${escapeHtml(order.code)}</span></div>
  <div class="row"><span>Meja</span><span>${escapeHtml(tableLabel)}</span></div>
  <div class="row"><span>Waktu</span><span>${escapeHtml(timeText)}</span></div>
  ${order.cashier?.name ? `<div class="row"><span>Kasir</span><span>${escapeHtml(order.cashier.name)}</span></div>` : ""}
  ${isGuestCheck ? `<div class="watermark">BUKAN BUKTI PEMBAYARAN SAH</div>` : ""}
  <div class="sep"></div>
  ${itemRows}
  <div class="sep"></div>
  <div class="row"><span>Subtotal</span><span>${escapeHtml(formatRp(order.subtotal))}</span></div>
  ${order.discount_amount > 0 ? `<div class="row"><span>Diskon</span><span>-${escapeHtml(formatRp(order.discount_amount))}</span></div>` : ""}
  <div class="row"><span>Service (${order.service_charge_percent}%)</span><span>${escapeHtml(formatRp(order.service_charge_amount))}</span></div>
  <div class="row"><span>PB1 (${order.tax_percent}%)</span><span>${escapeHtml(formatRp(order.tax_amount))}</span></div>
  ${order.rounding_amount !== 0 ? `<div class="row"><span>Pembulatan</span><span>${escapeHtml(formatRp(order.rounding_amount))}</span></div>` : ""}
  <div class="sep"></div>
  <div class="row bold"><span>TOTAL</span><span>${escapeHtml(formatRp(order.total_amount))}</span></div>
  ${
    payment
      ? `<div class="row"><span>Bayar (${escapeHtml(payment.method.toUpperCase())})</span><span>${escapeHtml(formatRp(payment.amount))}</span></div>`
      : ""
  }
  <div class="sep"></div>
  <div class="center">Terima kasih telah berkunjung!</div>
</body>
</html>`;
}

export function printHtmlDocument(html: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();
  iframe.contentWindow.focus();
  iframe.contentWindow.print();

  window.setTimeout(() => {
    iframe.remove();
  }, 1500);

  return true;
}

export async function printOrderReceipt(
  orderId: number | string,
  paymentId?: number,
  options?: { previewOnly?: boolean },
): Promise<PrintReceiptResponse> {
  const result = await apiPost<PrintReceiptResponse, { payment_id?: number }>(
    `/orders/${orderId}/print-receipt`,
    paymentId ? { payment_id: paymentId } : {},
  );

  if (!result.dispatched && !options?.previewOnly) {
    printHtmlDocument(buildThermalReceiptHtml(result.payload));
  }

  return result;
}

export async function reprintOrderStationTicket(
  orderId: number | string,
  station?: "kitchen" | "bar",
): Promise<PrintTicketResponse> {
  return apiPost<PrintTicketResponse, { station?: "kitchen" | "bar" }>(
    `/orders/${orderId}/print-ticket`,
    station ? { station } : {},
  );
}

export async function testPrintAgent(): Promise<TestPrintAgentResponse> {
  return apiPost<TestPrintAgentResponse>("/printing/test");
}
