import { apiClient, apiDelete, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api-client";
import type { AdminTableItem, TableFloorStatus } from "./types";

export interface AreaDto {
  id: number;
  outlet_id: number;
  name: string;
  sort_order: number;
  is_active: boolean;
  dining_tables_count?: number;
}

export interface DiningTableDto {
  id: number;
  outlet_id: number;
  area_id: number | null;
  area?: {
    id: number;
    name: string;
    sort_order?: number;
    is_active?: boolean;
  } | null;
  code: string;
  name?: string | null;
  capacity: number;
  pos_x?: number | null;
  pos_y?: number | null;
  status: string;
  status_label?: string | null;
  status_changed_at?: string | null;
  status_elapsed_minutes?: number;
  updated_at?: string | null;
  is_active: boolean;
  qr_token?: string | null;
  qr_payload?: string | null;
  qr_download_url?: string | null;
  qr_scans_today?: number;
}

export interface DiningTableQrResponse {
  table: DiningTableDto;
  qr: {
    payload: string;
    svg: string;
    download_url: string;
    file_name: string;
  };
}

export function inferAreaGroup(areaName?: string | null): AdminTableItem["areaGroup"] {
  const normalized = (areaName ?? "").toLowerCase();
  if (normalized.includes("terrace") || normalized.includes("outdoor")) return "Terrace";
  if (normalized.includes("lantai 2") || normalized.includes("vip") || normalized.includes("2")) {
    return "Lantai 2";
  }
  return "Lantai 1";
}

export function mapTableStatusToFloorStatus(status?: string | null): TableFloorStatus {
  switch ((status ?? "").toLowerCase()) {
    case "occupied":
      return "Terisi";
    case "billing":
      return "Billing";
    case "reserved":
      return "Reserved";
    case "available":
    default:
      return "Tersedia";
  }
}

export function mapDiningTableDtoToAdminItem(dto: DiningTableDto, index = 0): AdminTableItem {
  const areaName = dto.area?.name ?? "Lantai 1";
  const col = index % 5;
  const row = Math.floor(index / 5);

  return {
    id: String(dto.id),
    areaId: dto.area_id,
    code: dto.code,
    name: dto.name?.trim() || `Meja ${dto.code}`,
    area: areaName,
    areaGroup: inferAreaGroup(areaName),
    capacity: Number(dto.capacity ?? 4),
    status: dto.is_active ? "QR Aktif" : "Nonaktif",
    todayScans: Number(dto.qr_scans_today ?? 0),
    floorStatus: mapTableStatusToFloorStatus(dto.status),
    x: typeof dto.pos_x === "number" ? dto.pos_x : 60 + col * 180,
    y: typeof dto.pos_y === "number" ? dto.pos_y : 60 + row * 140,
    qrCodeUrl: dto.qr_payload ?? undefined,
    qrDownloadUrl: dto.qr_download_url ?? undefined,
  };
}

export async function fetchAreas(): Promise<AreaDto[]> {
  return apiGet<AreaDto[]>("/areas");
}

export async function createArea(payload: {
  name: string;
  sort_order?: number;
  is_active?: boolean;
}): Promise<AreaDto> {
  return apiPost<AreaDto>("/areas", payload);
}

export async function updateArea(
  areaId: number | string,
  payload: { name?: string; sort_order?: number; is_active?: boolean },
): Promise<AreaDto> {
  return apiPatch<AreaDto>(`/areas/${areaId}`, payload);
}

export async function deleteArea(areaId: number | string): Promise<void> {
  await apiDelete(`/areas/${areaId}`);
}

export async function fetchTables(): Promise<DiningTableDto[]> {
  return apiGet<DiningTableDto[]>("/tables");
}

export async function createTable(payload: {
  code: string;
  name?: string | null;
  area_id?: number | null;
  capacity?: number;
  is_active?: boolean;
}): Promise<DiningTableDto> {
  return apiPost<DiningTableDto>("/tables", payload);
}

export async function updateTable(
  tableId: number | string,
  payload: {
    code?: string;
    name?: string | null;
    area_id?: number | null;
    capacity?: number;
    pos_x?: number | null;
    pos_y?: number | null;
    is_active?: boolean;
  },
): Promise<DiningTableDto> {
  return apiPatch<DiningTableDto>(`/tables/${tableId}`, payload);
}

export async function saveTableLayout(
  positions: Array<{ id: number; pos_x: number; pos_y: number }>,
): Promise<DiningTableDto[]> {
  return apiPut<DiningTableDto[]>("/tables/layout", { positions });
}

export async function deleteTable(tableId: number | string): Promise<void> {
  await apiDelete(`/tables/${tableId}`);
}

export async function fetchTableQr(tableId: number | string): Promise<DiningTableQrResponse> {
  return apiGet<DiningTableQrResponse>(`/tables/${tableId}/qr`);
}

export async function downloadTableQrSvg(
  tableId: number | string,
  fileName?: string,
): Promise<void> {
  const response = await apiClient.get<Blob>(`/tables/${tableId}/qr.svg`, {
    responseType: "blob",
  });
  const blobUrl = URL.createObjectURL(response.data);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = fileName || `qr-meja-${tableId}.svg`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
}
