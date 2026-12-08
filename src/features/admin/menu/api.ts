import { apiClient, apiDelete, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api-client";
import type { AdminMenuItem, MenuKpiSummary } from "./types";

export type BeStationCode = "kitchen" | "bar";

export interface MenuCategoryDto {
  id: number;
  outlet_id?: number;
  name: string;
  slug: string;
  station: BeStationCode;
  station_label?: string | null;
  sort_order: number;
  is_active: boolean;
  menus_count?: number;
}

export interface MenuDto {
  id: number;
  outlet_id?: number;
  menu_category_id: number;
  category?: {
    id: number;
    name: string;
    slug?: string;
    station?: BeStationCode;
    station_label?: string | null;
  } | null;
  name: string;
  description?: string | null;
  price: number;
  station: BeStationCode;
  station_label?: string | null;
  is_available: boolean;
  is_sold_out: boolean;
  photo_path?: string | null;
  photo_url?: string | null;
}

export interface StationSummaryDto {
  value: BeStationCode;
  label: string;
  categories_count: number;
  menus_count: number;
  categories: Array<{
    id: number;
    name: string;
    slug: string;
    menus_count: number;
  }>;
}

export const FALLBACK_MENU_IMAGE =
  "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80";

const LOCAL_KITCHEN_FALLBACKS = [
  "/images/dishes/butter-chicken.png",
  "/images/dishes/chicken-tikka.png",
  "/images/dishes/tandoori-chicken.png",
  "/images/dishes/garlic-naan.png",
] as const;

const LOCAL_BAR_FALLBACKS = [
  "/images/dishes/mango-lassi.png",
  "/images/dishes/masala-chai.png",
] as const;

export function resolveMenuImageUrl(
  menu: Pick<MenuDto, "id" | "station" | "photo_url"> | null | undefined,
  station?: string,
  fallbackId = 0,
): string {
  if (menu?.photo_url) return menu.photo_url;
  const resolvedStation = menu?.station ?? station ?? "kitchen";
  const keyId = Math.abs(menu?.id ?? fallbackId);
  if (resolvedStation === "bar") {
    return LOCAL_BAR_FALLBACKS[keyId % LOCAL_BAR_FALLBACKS.length];
  }
  return LOCAL_KITCHEN_FALLBACKS[keyId % LOCAL_KITCHEN_FALLBACKS.length];
}

export function formatStationLabel(station: BeStationCode, stationLabel?: string | null): string {
  if (stationLabel) return stationLabel;
  return station === "bar" ? "Bar" : "Dapur";
}

export function mapMenuDtoToAdminItem(dto: MenuDto): AdminMenuItem {
  const isAvailable = Boolean(dto.is_available) && !dto.is_sold_out;

  return {
    id: String(dto.id),
    categoryId: dto.menu_category_id,
    // shortcut: BE MenuResource does not persist SKU or COGS/HPP fields yet.
    sku: `MENU-${String(dto.id).padStart(3, "0")}`,
    name: dto.name,
    category: dto.category?.name ?? "Lainnya",
    costPrice: 0,
    sellingPrice: Number(dto.price ?? 0),
    marginPercent: 0,
    station: formatStationLabel(dto.station, dto.station_label ?? dto.category?.station_label),
    status: isAvailable ? "available" : "sold_out",
    image: dto.photo_url || FALLBACK_MENU_IMAGE,
    photoUrl: dto.photo_url ?? null,
    description: dto.description ?? undefined,
  };
}

export function computeMenuKpiSummary(items: AdminMenuItem[]): MenuKpiSummary {
  const totalMenu = items.length;
  const activeMenu = items.filter((item) => item.status === "available").length;
  const soldOutMenu = totalMenu - activeMenu;
  const pricedItems = items.filter((item) => item.marginPercent > 0);
  const averageMarginPercent =
    pricedItems.length > 0
      ? Number(
          (
            pricedItems.reduce((sum, item) => sum + item.marginPercent, 0) / pricedItems.length
          ).toFixed(1),
        )
      : 0;

  return {
    totalMenu,
    totalChangePercent: 0,
    activeMenu,
    activeChangePercent: 0,
    soldOutMenu,
    soldOutChangePercent: 0,
    averageMarginPercent,
    marginChangePercent: 0,
  };
}

export async function fetchMenus(): Promise<MenuDto[]> {
  return apiGet<MenuDto[]>("/menus");
}

export async function createMenu(payload: {
  menu_category_id: number;
  name: string;
  description?: string | null;
  price: number;
  is_available?: boolean;
}): Promise<MenuDto> {
  return apiPost<MenuDto>("/menus", payload);
}

export async function updateMenu(
  menuId: number | string,
  payload: {
    menu_category_id?: number;
    name?: string;
    description?: string | null;
    price?: number;
    is_available?: boolean;
  },
): Promise<MenuDto> {
  return apiPatch<MenuDto>(`/menus/${menuId}`, payload);
}

export async function updateMenuAvailability(
  menuId: number | string,
  isAvailable: boolean,
): Promise<MenuDto> {
  return apiPatch<MenuDto>(`/menus/${menuId}/availability`, { is_available: isAvailable });
}

export async function deleteMenu(menuId: number | string): Promise<void> {
  await apiDelete(`/menus/${menuId}`);
}

export async function uploadMenuPhoto(menuId: number | string, file: File): Promise<MenuDto> {
  const formData = new FormData();
  formData.append("photo", file);
  const response = await apiClient.post<{ data: MenuDto }>(`/menus/${menuId}/photo`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}

export async function deleteMenuPhoto(menuId: number | string): Promise<MenuDto> {
  return apiDelete<MenuDto>(`/menus/${menuId}/photo`);
}

export async function fetchMenuCategories(): Promise<MenuCategoryDto[]> {
  return apiGet<MenuCategoryDto[]>("/menu-categories");
}

export async function createMenuCategory(payload: {
  name: string;
  station?: BeStationCode;
  sort_order?: number;
  is_active?: boolean;
}): Promise<MenuCategoryDto> {
  return apiPost<MenuCategoryDto>("/menu-categories", payload);
}

export async function deleteMenuCategory(categoryId: number | string): Promise<void> {
  await apiDelete(`/menu-categories/${categoryId}`);
}

export async function fetchStations(): Promise<StationSummaryDto[]> {
  return apiGet<StationSummaryDto[]>("/stations");
}

export async function updateStationCategories(
  station: BeStationCode,
  menuCategoryIds: number[],
): Promise<StationSummaryDto> {
  return apiPut<StationSummaryDto>(`/stations/${station}`, {
    menu_category_ids: menuCategoryIds,
  });
}
