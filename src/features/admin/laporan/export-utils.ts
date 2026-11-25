import type {
  ReportKpiItem,
  DailyRevenuePoint,
  CategoryDistributionItem,
  TopMenuItem,
  PaymentChannelItem,
} from "./types";

export type ExportSectionKey = "kpi" | "dailyTrend" | "categories" | "topMenus" | "paymentChannels";

export interface ReportExportPayload {
  period: string;
  dateRange: string;
  outlet: string;
  sections: ExportSectionKey[];
  kpis: ReportKpiItem[];
  dailyRevenue: DailyRevenuePoint[];
  categories: CategoryDistributionItem[];
  topMenus: TopMenuItem[];
  paymentChannels: PaymentChannelItem[];
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatRp(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function exportReportToCsv(payload: ReportExportPayload): string {
  const rows: string[][] = [
    ["Laporan Keuangan & Analitik JaMeja POS"],
    ["Periode", payload.period],
    ["Rentang Tanggal", payload.dateRange],
    ["Outlet", payload.outlet],
    ["Diekspor Pada", new Date().toLocaleString("id-ID")],
    [],
  ];

  if (payload.sections.includes("kpi")) {
    rows.push(["=== RINGKASAN KPI PENJUALAN ==="]);
    rows.push(["Metrik", "Nilai", "Perubahan", "Keterangan"]);
    for (const kpi of payload.kpis) {
      rows.push([kpi.title, kpi.value, kpi.changeText, kpi.subText]);
    }
    rows.push([]);
  }

  if (payload.sections.includes("dailyTrend")) {
    rows.push(["=== TREN PENDAPATAN HARIAN ==="]);
    rows.push(["Tanggal", "Pendapatan (Rp)"]);
    for (const point of payload.dailyRevenue) {
      rows.push([point.date, String(point.amount)]);
    }
    rows.push([]);
  }

  if (payload.sections.includes("categories")) {
    rows.push(["=== DISTRIBUSI KATEGORI MENU ==="]);
    rows.push(["Kategori", "Ringkasan", "Persentase (%)"]);
    for (const cat of payload.categories) {
      rows.push([cat.name, cat.amountText, `${cat.percentage}%`]);
    }
    rows.push([]);
  }

  if (payload.sections.includes("topMenus")) {
    rows.push(["=== TOP 5 MENU TERLARIS ==="]);
    rows.push(["Peringkat", "Nama Menu", "Porsi Terjual", "Pendapatan (Rp)", "Margin (%)"]);
    for (const menu of payload.topMenus) {
      rows.push([
        String(menu.rank),
        menu.name,
        String(menu.portions),
        String(menu.revenue),
        `${menu.marginPercent}%`,
      ]);
    }
    rows.push([]);
  }

  if (payload.sections.includes("paymentChannels")) {
    rows.push(["=== SALURAN PEMBAYARAN ==="]);
    rows.push(["Saluran", "Nominal (Rp)", "Persentase (%)"]);
    for (const ch of payload.paymentChannels) {
      rows.push([ch.name, String(ch.amount), `${ch.percentage}%`]);
    }
  }

  const csvContent = "\uFEFF" + rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");

  const slug = `${payload.period}-${payload.outlet}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const fileName = `jameja-laporan-${slug}.csv`;

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}

export function exportReportToPdf(payload: ReportExportPayload): void {
  const sectionsHtml: string[] = [];

  if (payload.sections.includes("kpi")) {
    sectionsHtml.push(`
      <section>
        <h2>Ringkasan KPI Penjualan</h2>
        <table>
          <thead><tr><th>Metrik</th><th>Nilai</th><th>Perubahan</th><th>Keterangan</th></tr></thead>
          <tbody>
            ${payload.kpis
              .map(
                (k) =>
                  `<tr><td>${k.title}</td><td><strong>${k.value}</strong></td><td>${k.changeText}</td><td>${k.subText}</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `);
  }

  if (payload.sections.includes("dailyTrend")) {
    sectionsHtml.push(`
      <section>
        <h2>Tren Pendapatan Harian</h2>
        <table>
          <thead><tr><th>Tanggal</th><th style="text-align:right">Pendapatan</th></tr></thead>
          <tbody>
            ${payload.dailyRevenue
              .map(
                (d) =>
                  `<tr><td>${d.date}</td><td style="text-align:right">${formatRp(d.amount)}</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `);
  }

  if (payload.sections.includes("categories")) {
    sectionsHtml.push(`
      <section>
        <h2>Distribusi Kategori Menu</h2>
        <table>
          <thead><tr><th>Kategori</th><th>Nominal</th><th style="text-align:right">Porsi</th></tr></thead>
          <tbody>
            ${payload.categories
              .map(
                (c) =>
                  `<tr><td>${c.name}</td><td>${c.amountText}</td><td style="text-align:right">${c.percentage}%</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `);
  }

  if (payload.sections.includes("topMenus")) {
    sectionsHtml.push(`
      <section>
        <h2>Top 5 Menu Terlaris</h2>
        <table>
          <thead><tr><th>#</th><th>Nama Menu</th><th style="text-align:right">Porsi</th><th style="text-align:right">Pendapatan</th><th style="text-align:right">Margin</th></tr></thead>
          <tbody>
            ${payload.topMenus
              .map(
                (m) =>
                  `<tr><td>${m.rank}</td><td>${m.name}</td><td style="text-align:right">${m.portions}</td><td style="text-align:right">${formatRp(m.revenue)}</td><td style="text-align:right">+${m.marginPercent}%</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `);
  }

  if (payload.sections.includes("paymentChannels")) {
    sectionsHtml.push(`
      <section>
        <h2>Saluran Pembayaran</h2>
        <table>
          <thead><tr><th>Saluran</th><th style="text-align:right">Nominal</th><th style="text-align:right">Porsi</th></tr></thead>
          <tbody>
            ${payload.paymentChannels
              .map(
                (p) =>
                  `<tr><td>${p.name}</td><td style="text-align:right">${formatRp(p.amount)}</td><td style="text-align:right">${p.percentage}%</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>
    `);
  }

  const html = `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="utf-8" />
        <title>Laporan Keuangan JaMeja POS — ${payload.period}</title>
        <style>
          body { font-family: Inter, -apple-system, sans-serif; color: #09090B; padding: 32px; margin: 0; }
          header { border-bottom: 1px solid #E4E4E7; padding-bottom: 16px; margin-bottom: 24px; }
          h1 { font-size: 20px; margin: 0 0 6px 0; }
          .meta { font-size: 12px; color: #71717A; }
          section { margin-bottom: 24px; break-inside: avoid; }
          h2 { font-size: 14px; margin: 0 0 8px 0; color: #18181B; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #E4E4E7; padding: 8px 10px; text-align: left; font-variant-numeric: tabular-nums; }
          th { background: #F8F8FA; font-weight: 600; color: #52525B; }
        </style>
      </head>
      <body>
        <header>
          <h1>Laporan Keuangan &amp; Analitik — JaMeja POS</h1>
          <div class="meta">Periode: ${payload.period} (${payload.dateRange}) · Outlet: ${payload.outlet} · Dicetak: ${new Date().toLocaleString("id-ID")}</div>
        </header>
        ${sectionsHtml.join("")}
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (doc && iframe.contentWindow) {
    doc.open();
    doc.write(html);
    doc.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }

  setTimeout(() => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }, 1500);
}
