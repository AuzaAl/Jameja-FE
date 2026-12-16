"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, Pencil, Plus, TicketPercent, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { fetchAdminMenus } from "@/features/admin/menu/api";
import {
  createPromoBanner,
  createVoucher,
  deletePromoBanner,
  deleteVoucher,
  fetchPromoBanners,
  fetchVouchers,
  updatePromoBanner,
  updateVoucher,
  type PromoBannerDto,
  type PromoBannerPayload,
  type VoucherDto,
  type VoucherPayload,
} from "@/features/admin/promo/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";

type ActiveTab = "banners" | "vouchers";

const EMPTY_BANNER_FORM: PromoBannerPayload = {
  title: "",
  subtitle: "",
  badge_text: "Promo Outlet",
  image_path: "",
  target_menu_id: null,
  voucher_code: "",
  sort_order: 1,
  is_active: true,
};

const EMPTY_VOUCHER_FORM: VoucherPayload = {
  code: "",
  name: "",
  description: "",
  type: "fixed",
  value: 10000,
  min_order_amount: 50000,
  max_discount: null,
  usage_limit: null,
  is_active: true,
};

export function AdminPromoView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();

  const [activeTab, setActiveTab] = useState<ActiveTab>("banners");
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBannerDto | null>(null);
  const [bannerForm, setBannerForm] = useState<PromoBannerPayload>(EMPTY_BANNER_FORM);

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<VoucherDto | null>(null);
  const [voucherForm, setVoucherForm] = useState<VoucherPayload>(EMPTY_VOUCHER_FORM);

  const bannersQuery = useQuery({
    queryKey: ["admin", "promo-banners", currentOutlet?.id],
    queryFn: fetchPromoBanners,
    enabled: Boolean(currentOutlet?.id),
  });

  const vouchersQuery = useQuery({
    queryKey: ["admin", "vouchers", currentOutlet?.id],
    queryFn: fetchVouchers,
    enabled: Boolean(currentOutlet?.id),
  });

  const menusQuery = useQuery({
    queryKey: ["admin", "menus", "promo-select", currentOutlet?.id],
    queryFn: () => fetchAdminMenus(),
    enabled: Boolean(currentOutlet?.id),
  });

  const saveBannerMutation = useMutation({
    mutationFn: () => {
      const payload: PromoBannerPayload = {
        ...bannerForm,
        subtitle: bannerForm.subtitle?.trim() || null,
        badge_text: bannerForm.badge_text?.trim() || null,
        image_path: bannerForm.image_path?.trim() || null,
        voucher_code: bannerForm.voucher_code?.trim().toUpperCase() || null,
      };
      return editingBanner
        ? updatePromoBanner(editingBanner.id, payload)
        : createPromoBanner(payload);
    },
    onSuccess: () => {
      toast.success(editingBanner ? "Banner promo diperbarui" : "Banner promo ditambahkan");
      setBannerModalOpen(false);
      setEditingBanner(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const toggleBannerMutation = useMutation({
    mutationFn: (banner: PromoBannerDto) =>
      updatePromoBanner(banner.id, { is_active: !banner.is_active }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const deleteBannerMutation = useMutation({
    mutationFn: (id: number) => deletePromoBanner(id),
    onSuccess: () => {
      toast.success("Banner promo dihapus");
      void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const saveVoucherMutation = useMutation({
    mutationFn: () => {
      const payload: VoucherPayload = {
        ...voucherForm,
        code: voucherForm.code.trim().toUpperCase(),
        description: voucherForm.description?.trim() || null,
        min_order_amount: Number(voucherForm.min_order_amount ?? 0),
        max_discount:
          voucherForm.type === "percent" && voucherForm.max_discount
            ? Number(voucherForm.max_discount)
            : null,
        usage_limit: voucherForm.usage_limit ? Number(voucherForm.usage_limit) : null,
      };
      return editingVoucher ? updateVoucher(editingVoucher.id, payload) : createVoucher(payload);
    },
    onSuccess: () => {
      toast.success(editingVoucher ? "Kode voucher diperbarui" : "Kode voucher dibuat");
      setVoucherModalOpen(false);
      setEditingVoucher(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "vouchers"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const toggleVoucherMutation = useMutation({
    mutationFn: (voucher: VoucherDto) =>
      updateVoucher(voucher.id, { is_active: !voucher.is_active }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "vouchers"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const deleteVoucherMutation = useMutation({
    mutationFn: (id: number) => deleteVoucher(id),
    onSuccess: () => {
      toast.success("Voucher dihapus");
      void queryClient.invalidateQueries({ queryKey: ["admin", "vouchers"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const banners = bannersQuery.data ?? [];
  const vouchers = vouchersQuery.data ?? [];
  const menus = menusQuery.data ?? [];

  const openCreateBanner = () => {
    setEditingBanner(null);
    setBannerForm({ ...EMPTY_BANNER_FORM, sort_order: banners.length + 1 });
    setBannerModalOpen(true);
  };

  const openEditBanner = (b: PromoBannerDto) => {
    setEditingBanner(b);
    setBannerForm({
      title: b.title,
      subtitle: b.subtitle ?? "",
      badge_text: b.badge_text ?? "",
      image_path: b.image_url ?? "",
      target_menu_id: b.target_menu_id ?? null,
      voucher_code: b.voucher_code ?? "",
      sort_order: b.sort_order,
      is_active: b.is_active,
    });
    setBannerModalOpen(true);
  };

  const openCreateVoucher = () => {
    setEditingVoucher(null);
    setVoucherForm(EMPTY_VOUCHER_FORM);
    setVoucherModalOpen(true);
  };

  const openEditVoucher = (v: VoucherDto) => {
    setEditingVoucher(v);
    setVoucherForm({
      code: v.code,
      name: v.name,
      description: v.description ?? "",
      type: v.type,
      value: v.value,
      min_order_amount: Number(v.min_order_amount ?? 0),
      max_discount: v.max_discount ?? null,
      usage_limit: v.usage_limit ?? null,
      is_active: v.is_active,
    });
    setVoucherModalOpen(true);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased">
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar greeting="Promo & Voucher" userName={user?.name} userRole={user?.role} />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Top Bar: Tabs + Primary Action */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="border-specular-neutral inline-flex items-center gap-1 rounded-[10px] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("banners")}
                  className={`flex h-[32px] cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13px] font-medium whitespace-nowrap transition ${
                    activeTab === "banners"
                      ? "bg-[#09090B] text-white"
                      : "text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  <ImageIcon className="size-3.5 shrink-0" />
                  <span>Banner Promo QR ({banners.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("vouchers")}
                  className={`flex h-[32px] cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13px] font-medium whitespace-nowrap transition ${
                    activeTab === "vouchers"
                      ? "bg-[#09090B] text-white"
                      : "text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  <TicketPercent className="size-3.5 shrink-0" />
                  <span>Kode Voucher ({vouchers.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={activeTab === "banners" ? openCreateBanner : openCreateVoucher}
                className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <Plus className="size-4" />
                <span>{activeTab === "banners" ? "Tambah Banner" : "Buat Voucher"}</span>
              </button>
            </div>

            {activeTab === "banners" ? (
              <section className="border-specular-neutral overflow-hidden rounded-[16px] bg-white shadow-2xs">
                <div className="border-b border-[#E4E4E7] px-5 py-4">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">
                    Banner Promo Self-Order QR
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#71717A]">
                    Banner aktif tampil langsung di halaman menu pelanggan untuk outlet{" "}
                    {currentOutlet?.name ?? "aktif"}.
                  </p>
                </div>

                {bannersQuery.isPending ? (
                  <div className="p-8 text-center text-[13px] text-[#71717A]">
                    Memuat daftar banner promo...
                  </div>
                ) : banners.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-[14px] font-medium text-[#09090B]">Belum ada banner promo</p>
                    <p className="mt-1 text-[12.5px] text-[#71717A]">
                      Tambahkan banner untuk menampilkan promo menu atau kode voucher di halaman QR
                      pelanggan.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left">
                      <thead>
                        <tr className="border-b border-[#F4F4F5] text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                          <th className="px-5 py-3">Banner</th>
                          <th className="px-4 py-3">Kode Voucher</th>
                          <th className="px-4 py-3">Target Menu</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
                        {banners.map((banner) => (
                          <tr key={banner.id} className="hover:bg-[#FAFAFA]">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                                  {banner.image_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={banner.image_url}
                                      alt={banner.title}
                                      className="size-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex size-full items-center justify-center text-[#A1A1AA]">
                                      <ImageIcon className="size-4" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-[#09090B]">
                                    {banner.title}
                                  </p>
                                  <p className="truncate text-[12px] text-[#71717A]">
                                    {banner.subtitle || banner.badge_text || "Tanpa subjudul"}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[12.5px] text-[#18181B]">
                              {banner.voucher_code || "—"}
                            </td>
                            <td className="px-4 py-3.5 text-[#52525B]">
                              {banner.target_menu_name || "Semua Menu"}
                            </td>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => toggleBannerMutation.mutate(banner)}
                                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-[#18181B]"
                              >
                                <span
                                  className={`size-1.5 rounded-full ${
                                    banner.is_active ? "bg-[#059669]" : "bg-[#A1A1AA]"
                                  }`}
                                />
                                <span>{banner.is_active ? "Aktif" : "Nonaktif"}</span>
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditBanner(banner)}
                                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]"
                                  aria-label={`Edit ${banner.title}`}
                                >
                                  <Pencil className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteBannerMutation.mutate(banner.id)}
                                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#DC2626]"
                                  aria-label={`Hapus ${banner.title}`}
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ) : (
              <section className="border-specular-neutral overflow-hidden rounded-[16px] bg-white shadow-2xs">
                <div className="border-b border-[#E4E4E7] px-5 py-4">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">
                    Daftar Kode Voucher & Diskon
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#71717A]">
                    Kode voucher dapat digunakan langsung oleh pelanggan di Keranjang QR maupun oleh
                    kasir di POS.
                  </p>
                </div>

                {vouchersQuery.isPending ? (
                  <div className="p-8 text-center text-[13px] text-[#71717A]">
                    Memuat daftar voucher...
                  </div>
                ) : vouchers.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-[14px] font-medium text-[#09090B]">Belum ada kode voucher</p>
                    <p className="mt-1 text-[12.5px] text-[#71717A]">
                      Buat kode promo potongan nominal atau persentase untuk meningkatkan transaksi.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left">
                      <thead>
                        <tr className="border-b border-[#F4F4F5] text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                          <th className="px-5 py-3">Kode & Nama</th>
                          <th className="px-4 py-3">Nilai Diskon</th>
                          <th className="px-4 py-3">Min. Transaksi</th>
                          <th className="px-4 py-3">Pemakaian</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
                        {vouchers.map((v) => (
                          <tr key={v.id} className="hover:bg-[#FAFAFA]">
                            <td className="px-5 py-3.5">
                              <p className="font-mono text-[13px] font-semibold text-[#09090B]">
                                {v.code}
                              </p>
                              <p className="text-[12px] text-[#71717A]">{v.name}</p>
                            </td>
                            <td className="px-4 py-3.5 font-mono font-medium text-[#09090B] tabular-nums">
                              {v.type === "percent"
                                ? `${v.value}%${v.max_discount ? ` (maks Rp ${v.max_discount.toLocaleString("id-ID")})` : ""}`
                                : `Rp ${v.value.toLocaleString("id-ID")}`}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[#52525B] tabular-nums">
                              Rp {Number(v.min_order_amount ?? 0).toLocaleString("id-ID")}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[#52525B] tabular-nums">
                              {Number(v.used_count ?? 0)} / {v.usage_limit ?? "∞"}
                            </td>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => toggleVoucherMutation.mutate(v)}
                                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-[#18181B]"
                              >
                                <span
                                  className={`size-1.5 rounded-full ${
                                    v.is_active ? "bg-[#059669]" : "bg-[#A1A1AA]"
                                  }`}
                                />
                                <span>{v.is_active ? "Aktif" : "Nonaktif"}</span>
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditVoucher(v)}
                                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]"
                                  aria-label={`Edit ${v.code}`}
                                >
                                  <Pencil className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteVoucherMutation.mutate(v.id)}
                                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#DC2626]"
                                  aria-label={`Hapus ${v.code}`}
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Banner Modal */}
      {bannerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBannerModalOpen(false);
          }}
        >
          <div className="border-specular-neutral w-full max-w-md rounded-[16px] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-[#09090B]">
                {editingBanner ? "Edit Banner Promo" : "Tambah Banner Promo"}
              </h3>
              <button
                type="button"
                onClick={() => setBannerModalOpen(false)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] hover:bg-zinc-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveBannerMutation.mutate();
              }}
              className="space-y-3.5 p-5"
            >
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                  Judul Banner
                </label>
                <input
                  type="text"
                  required
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Contoh: Hemat Makan Siang Rp 15.000"
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                  Subjudul / Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={bannerForm.subtitle ?? ""}
                  onChange={(e) => setBannerForm((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Gunakan kode JAMEJA15 di keranjang"
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Label Kecil
                  </label>
                  <input
                    type="text"
                    value={bannerForm.badge_text ?? ""}
                    onChange={(e) => setBannerForm((p) => ({ ...p, badge_text: e.target.value }))}
                    placeholder="Promo Spesial"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Tautkan Kode Voucher
                  </label>
                  <input
                    type="text"
                    value={bannerForm.voucher_code ?? ""}
                    onChange={(e) =>
                      setBannerForm((p) => ({ ...p, voucher_code: e.target.value.toUpperCase() }))
                    }
                    placeholder="JAMEJA15"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] uppercase outline-none focus:border-[#09090B]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                  URL Gambar (Opsional)
                </label>
                <input
                  type="text"
                  value={bannerForm.image_path ?? ""}
                  onChange={(e) => setBannerForm((p) => ({ ...p, image_path: e.target.value }))}
                  placeholder="/images/menu/..."
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                  Menu Tujuan Saat Diklik (Opsional)
                </label>
                <select
                  value={bannerForm.target_menu_id ?? ""}
                  onChange={(e) =>
                    setBannerForm((p) => ({
                      ...p,
                      target_menu_id: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                >
                  <option value="">Tidak ada (hanya banner info / salin voucher)</option>
                  {menus.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBannerModalOpen(false)}
                  className="h-9 cursor-pointer rounded-lg border border-[#E4E4E7] bg-white px-4 text-[13px] font-medium text-[#18181B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveBannerMutation.isPending}
                  className="h-9 cursor-pointer rounded-lg bg-[#09090B] px-4 text-[13px] font-semibold text-white disabled:opacity-60"
                >
                  {saveBannerMutation.isPending ? "Menyimpan..." : "Simpan Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voucher Modal */}
      {voucherModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVoucherModalOpen(false);
          }}
        >
          <div className="border-specular-neutral w-full max-w-md rounded-[16px] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-[#09090B]">
                {editingVoucher ? "Edit Kode Voucher" : "Buat Kode Voucher"}
              </h3>
              <button
                type="button"
                onClick={() => setVoucherModalOpen(false)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] hover:bg-zinc-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveVoucherMutation.mutate();
              }}
              className="space-y-3.5 p-5"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Kode Voucher
                  </label>
                  <input
                    type="text"
                    required
                    value={voucherForm.code}
                    onChange={(e) =>
                      setVoucherForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                    }
                    placeholder="JAMEJA15"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] uppercase outline-none focus:border-[#09090B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Tipe Diskon
                  </label>
                  <select
                    value={voucherForm.type}
                    onChange={(e) =>
                      setVoucherForm((p) => ({
                        ...p,
                        type: e.target.value as "fixed" | "percent",
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                  >
                    <option value="fixed">Potongan Nominal (Rp)</option>
                    <option value="percent">Potongan Persen (%)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                  Nama Promo
                </label>
                <input
                  type="text"
                  required
                  value={voucherForm.name}
                  onChange={(e) => setVoucherForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Diskon Makan Siang"
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] outline-none focus:border-[#09090B]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    {voucherForm.type === "percent" ? "Persentase (%)" : "Nominal (Rp)"}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={voucherForm.type === "percent" ? 100 : undefined}
                    value={voucherForm.value}
                    onChange={(e) =>
                      setVoucherForm((p) => ({ ...p, value: Number(e.target.value) }))
                    }
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#09090B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Min. Transaksi (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={voucherForm.min_order_amount ?? 0}
                    onChange={(e) =>
                      setVoucherForm((p) => ({ ...p, min_order_amount: Number(e.target.value) }))
                    }
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#09090B]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {voucherForm.type === "percent" && (
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                      Maks. Diskon (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={voucherForm.max_discount ?? ""}
                      onChange={(e) =>
                        setVoucherForm((p) => ({
                          ...p,
                          max_discount: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      placeholder="Opsional"
                      className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#09090B]"
                    />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#18181B]">
                    Kuota Pakai (Kosong = ∞)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={voucherForm.usage_limit ?? ""}
                    onChange={(e) =>
                      setVoucherForm((p) => ({
                        ...p,
                        usage_limit: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="Tak terbatas"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#09090B]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVoucherModalOpen(false)}
                  className="h-9 cursor-pointer rounded-lg border border-[#E4E4E7] bg-white px-4 text-[13px] font-medium text-[#18181B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveVoucherMutation.isPending}
                  className="h-9 cursor-pointer rounded-lg bg-[#09090B] px-4 text-[13px] font-semibold text-white disabled:opacity-60"
                >
                  {saveVoucherMutation.isPending ? "Menyimpan..." : "Simpan Voucher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
