import { describe, expect, it } from "vitest";
import {
  buildReportCsvContent,
  buildReportPdfHtml,
  type ReportExportPayload,
} from "./export-utils";

const maliciousPayload: ReportExportPayload = {
  period: 'Harian <script>alert("xss")</script>',
  dateRange: '2026-12-01" onmouseover="alert(1)',
  outlet: "Outlet <img src=x onerror=alert(1)>",
  sections: ["kpi", "dailyTrend", "categories", "topMenus", "paymentChannels"],
  kpis: [
    {
      id: "kpi-1",
      title: '=SUM(1+1) <b onclick="alert(1)">KPI</b>',
      value: "<svg onload=alert(1)>",
      changeText: "+CMD|' /C calc'!A0",
      changePositive: true,
      subText: "-HYPERLINK('https://evil.test')",
      actionText: "Lihat detail",
    },
  ],
  dailyRevenue: [{ date: "<script>2</script>", amount: 50000, label: "Des" }],
  categories: [
    {
      name: '@SUM(1,2) <script>alert("cat")</script>',
      amountText: "Rp 50.000",
      percentage: 100,
      color: "#09090B",
    },
  ],
  topMenus: [
    {
      rank: 1,
      name: '=IMPORTXML("http://evil") <iframe src=javascript:alert(1)>',
      portions: 5,
      revenue: 50000,
      marginPercent: 40,
      image: "/images/menu/default.jpg",
    },
  ],
  paymentChannels: [
    {
      name: "\t+1+1 <script>pay</script>",
      amount: 50000,
      percentage: 100,
      color: "#F97316",
    },
  ],
};

describe("admin report export sanitization", () => {
  it("HTML-escapes all interpolated report values in PDF print output", () => {
    const html = buildReportPdfHtml(maliciousPayload);

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<svg onload=");
    expect(html).not.toContain("<iframe src=");
    expect(html).toContain("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).toContain("&lt;svg onload=alert(1)&gt;");
    expect(html).toContain("&lt;iframe src=javascript:alert(1)&gt;");
  });

  it("neutralizes spreadsheet formula prefixes in exported CSV cells", () => {
    const csv = buildReportCsvContent(maliciousPayload);

    expect(csv).toContain(`"'=SUM(1+1)`);
    expect(csv).toContain("'+CMD|");
    expect(csv).toContain("'-HYPERLINK(");
    expect(csv).toContain("'@SUM(1,2)");
    expect(csv).toContain(`"'=IMPORTXML(`);
    expect(csv).toContain("'\t+1+1");
  });
});
