import { apiClient, apiDelete, apiGet, apiPost, apiPut } from "@/lib/api-client";

export interface PromoBannerDto {
  id: number;
  outlet_id: number | null;
  title: string;
  subtitle?: string | null;
  badge_text?: string | null;
  image_path?: string | null;
  image_url?: string | null;
  target_menu_id?: number | null;
  target_menu_name?: string | null;
  voucher_code?: string | null;
  sort_order: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  created_at?: string;
}

export interface PromoBannerPayload {
  title: string;
  subtitle?: string | null;
  badge_text?: string | null;
  image_path?: string | null;
  target_menu_id?: number | null;
  voucher_code?: string | null;
  sort_order?: number;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface VoucherDto {
  id: number;
  outlet_id: number | null;
  code: string;
  name: string;
  description?: string | null;
  type: "fixed" | "percent";
  value: number;
  min_order_amount: number;
  max_discount?: number | null;
  usage_limit?: number | null;
  used_count: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  created_at?: string;
}

export interface VoucherPayload {
  code: string;
  name: string;
  description?: string | null;
  type: "fixed" | "percent";
  value: number;
  min_order_amount?: number;
  max_discount?: number | null;
  usage_limit?: number | null;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export async function fetchPromoBanners(): Promise<PromoBannerDto[]> {
  return apiGet<PromoBannerDto[]>("/promos");
}

export async function createPromoBanner(payload: PromoBannerPayload): Promise<PromoBannerDto> {
  return apiPost<PromoBannerDto>("/promos", payload);
}

export async function updatePromoBanner(
  id: number,
  payload: Partial<PromoBannerPayload>,
): Promise<PromoBannerDto> {
  return apiPut<PromoBannerDto>(`/promos/${id}`, payload);
}

export async function uploadPromoBannerImage(id: number, file: File): Promise<PromoBannerDto> {
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiClient.post<{ data: PromoBannerDto }>(`/promos/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}

export async function deletePromoBanner(id: number): Promise<void> {
  await apiDelete(`/promos/${id}`);
}

export async function fetchVouchers(): Promise<VoucherDto[]> {
  return apiGet<VoucherDto[]>("/vouchers");
}

export async function createVoucher(payload: VoucherPayload): Promise<VoucherDto> {
  return apiPost<VoucherDto>("/vouchers", payload);
}

export async function updateVoucher(
  id: number,
  payload: Partial<VoucherPayload>,
): Promise<VoucherDto> {
  return apiPut<VoucherDto>(`/vouchers/${id}`, payload);
}

export async function deleteVoucher(id: number): Promise<void> {
  await apiDelete(`/vouchers/${id}`);
}
