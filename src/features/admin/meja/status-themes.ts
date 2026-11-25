import type { AdminTableItem, TableFloorStatus } from "./types";

export type VisualFloorStatus = TableFloorStatus | "Diblokir";

export interface TableStatusTheme {
  bodyBg: string;
  codeColor: string;
  seatsColor: string;
  badgeBg: string;
  badgeColor: string;
  chairBg: string;
  strokeTop: string;
  chairStrokeTop: string;
  chairStrokeBottom: string;
}

export const TABLE_STATUS_THEMES: Record<VisualFloorStatus, TableStatusTheme> = {
  Terisi: {
    bodyBg: "#FEF3C7",
    codeColor: "#78350F",
    seatsColor: "#92400E",
    badgeBg: "#FDE68A",
    badgeColor: "#78350F",
    chairBg: "#FDE68A",
    strokeTop: "#F59E0B",
    chairStrokeTop: "rgba(245, 158, 11, 0.70)",
    chairStrokeBottom: "rgba(245, 158, 11, 0.10)",
  },
  Tersedia: {
    bodyBg: "#F1F5F9",
    codeColor: "#0F172A",
    seatsColor: "#475569",
    badgeBg: "#E2E8F0",
    badgeColor: "#1E293B",
    chairBg: "#E2E8F0",
    strokeTop: "#94A3B8",
    chairStrokeTop: "rgba(148, 163, 184, 0.70)",
    chairStrokeBottom: "rgba(148, 163, 184, 0.10)",
  },
  Billing: {
    bodyBg: "#FFEDD5",
    codeColor: "#9A3412",
    seatsColor: "#9A3412",
    badgeBg: "#FED7AA",
    badgeColor: "#7C2D12",
    chairBg: "#FED7AA",
    strokeTop: "#F97316",
    chairStrokeTop: "rgba(249, 115, 22, 0.70)",
    chairStrokeBottom: "rgba(249, 115, 22, 0.10)",
  },
  Reserved: {
    bodyBg: "#F3E8FF",
    codeColor: "#5B21B6",
    seatsColor: "#6B21A8",
    badgeBg: "#E9D5FF",
    badgeColor: "#5B21B6",
    chairBg: "#E9D5FF",
    strokeTop: "#A855F7",
    chairStrokeTop: "rgba(168, 85, 247, 0.70)",
    chairStrokeBottom: "rgba(168, 85, 247, 0.10)",
  },
  Diblokir: {
    bodyBg: "#E4E4E7",
    codeColor: "#52525B",
    seatsColor: "#71717A",
    badgeBg: "#D4D4D8",
    badgeColor: "#3F3F46",
    chairBg: "#D4D4D8",
    strokeTop: "#A1A1AA",
    chairStrokeTop: "rgba(161, 161, 170, 0.70)",
    chairStrokeBottom: "rgba(161, 161, 170, 0.10)",
  },
};

export function getTableVisualStatus(table: AdminTableItem): VisualFloorStatus {
  return table.status === "Nonaktif" ? "Diblokir" : table.floorStatus;
}
