"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  TicketPercent,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { DateTimeField } from "@/components/shared/date-time-field";
import { SelectField } from "@/components/shared/form-field";
import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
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
  uploadPromoBannerImage,
  type PromoBannerDto,
  type PromoBannerPayload,
  type VoucherDto,
  type VoucherPayload,
} from "@/features/admin/promo/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { clearFormDraft, readFormDraft, writeFormDraft } from "@/lib/form-draft";

const NEW_BANNER_DRAFT_KEY = "jameja_new_promo_banner_draft_v1";
const NEW_VOUCHER_DRAFT_KEY = "jameja_new_promo_voucher_draft_v1";

type ActiveTab = "banners" | "vouchers";

const EMPTY_BANNER_FORM: PromoBannerPayload = {
  title: "",
  subtitle: null,
  badge_text: null,
  image_path: null,
  target_menu_id: null,
  voucher_code: "",
  sort_order: 1,
  starts_at: null,
  ends_at: null,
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
  starts_at: null,
  ends_at: null,
  is_active: true,
};

const SOFT_INPUT_CLASS =
  "h-[38px] w-full rounded-[9px] border border-transparent bg-[#F4F5F7] px-3 text-[13px] text-[#09090B] transition outline-none placeholder:text-[#A1A1AA] focus:border-black/15 focus:bg-white focus:ring-2 focus:ring-[#09090B]/8";

const NONE_OPTION_VALUE = "__none__";
const SELECT_FIELD_CLASS =
  "gap-1.5 [&_label]:text-[12px] [&_label]:font-medium [&_label]:text-[#27272A]";
const SOFT_SELECT_TRIGGER_CLASS =
  "h-[38px] data-[size=default]:h-[38px] w-full rounded-[9px] border-0 bg-[#F4F5F7] px-3 py-0 text-[13px] font-normal text-[#09090B] transition-all focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10";

function formatRupiah(amount: number): string {
  return `Rp ${Math.max(0, Math.round(amount)).toLocaleString("id-ID")}`;
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDatetimeLocalValue(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function formatScheduleHint(startsAt?: string | null, endsAt?: string | null): string | null {
  if (!startsAt && !endsAt) return null;
  const fmt = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };
  if (startsAt && endsAt) return `${fmt(startsAt)} – ${fmt(endsAt)}`;
  if (startsAt) return `Mulai ${fmt(startsAt)}`;
  return `s.d. ${fmt(endsAt as string)}`;
}

function computeVoucherPreview(form: VoucherPayload): {
  subtotal: number;
  discount: number;
  finalTotal: number;
  capped: boolean;
} {
  const minOrder = Math.max(0, Number(form.min_order_amount ?? 0));
  const subtotal = Math.max(100000, minOrder);
  const rawValue = Math.max(0, Number(form.value ?? 0));

  if (form.type === "percent") {
    const uncapped = Math.round((subtotal * Math.min(100, rawValue)) / 100);
    const maxCap = form.max_discount ? Math.max(0, Number(form.max_discount)) : null;
    const capped = maxCap !== null && uncapped > maxCap;
    const discount = Math.min(subtotal, capped && maxCap !== null ? maxCap : uncapped);
    return { subtotal, discount, finalTotal: subtotal - discount, capped };
  }

  const discount = Math.min(subtotal, rawValue);
  return { subtotal, discount, finalTotal: subtotal - discount, capped: false };
}

function validateScheduleRange(startsAt?: string | null, endsAt?: string | null): string | null {
  const startIso = fromDatetimeLocalValue(startsAt);
  const endIso = fromDatetimeLocalValue(endsAt);
  if (startIso && endIso && new Date(endIso).getTime() < new Date(startIso).getTime()) {
    return "Tanggal selesai harus sama atau setelah tanggal mulai.";
  }
  return null;
}

export function AdminPromoView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();

  const [activeTab, setActiveTab] = useState<ActiveTab>("banners");

  const [bannerDrawerOpen, setBannerDrawerOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<PromoBannerDto | null>(null);
  const [bannerForm, setBannerForm] = useState<PromoBannerPayload>(EMPTY_BANNER_FORM);
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [removeBannerImage, setRemoveBannerImage] = useState(false);

  const [voucherDrawerOpen, setVoucherDrawerOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<VoucherDto | null>(null);
  const [voucherForm, setVoucherForm] = useState<VoucherPayload>(EMPTY_VOUCHER_FORM);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  useEffect(() => {
    if (!bannerDrawerOpen || editingBanner) return;
    writeFormDraft<PromoBannerPayload>(NEW_BANNER_DRAFT_KEY, {
      ...bannerForm,
      image_path: null,
    });
  }, [bannerDrawerOpen, editingBanner, bannerForm]);

  useEffect(() => {
    if (!voucherDrawerOpen || editingVoucher) return;
    writeFormDraft<VoucherPayload>(NEW_VOUCHER_DRAFT_KEY, voucherForm);
  }, [voucherDrawerOpen, editingVoucher, voucherForm]);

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

  const banners = useMemo(() => bannersQuery.data ?? [], [bannersQuery.data]);
  const activeBannerCount = useMemo(
    () => banners.filter((banner) => banner.is_active && Boolean(banner.image_url)).length,
    [banners],
  );
  const vouchers = useMemo(() => vouchersQuery.data ?? [], [vouchersQuery.data]);
  const menus = menusQuery.data ?? [];

  const voucherOptions = useMemo(() => {
    const existing = vouchers.map((v) => ({
      code: v.code,
      label: v.is_active ? `${v.code} — ${v.name}` : `${v.code} — ${v.name} (Draft)`,
    }));
    const currentCode = bannerForm.voucher_code?.trim().toUpperCase();
    if (currentCode && !existing.some((v) => v.code === currentCode)) {
      return [{ code: currentCode, label: `${currentCode} (tersimpan)` }, ...existing];
    }
    return existing;
  }, [vouchers, bannerForm.voucher_code]);

  const effectiveBannerPreviewUrl =
    localPreviewUrl ?? (!removeBannerImage ? (editingBanner?.image_url ?? null) : null);

  const voucherSimulation = useMemo(() => computeVoucherPreview(voucherForm), [voucherForm]);

  const resetBannerImageState = () => {
    setBannerImageFile(null);
    setLocalPreviewUrl(null);
    setRemoveBannerImage(false);
  };

  const closeBannerDrawer = () => {
    setBannerDrawerOpen(false);
    // Only clear unsaved file preview when closing an edit session so create drafts stay intact.
    if (editingBanner) {
      setEditingBanner(null);
      resetBannerImageState();
    }
  };

  const closeVoucherDrawer = () => {
    setVoucherDrawerOpen(false);
    setEditingVoucher(null);
  };

  const hasBannerDraft =
    !editingBanner &&
    (bannerForm.title.trim() !== "" ||
      Boolean(bannerForm.voucher_code?.trim()) ||
      bannerForm.target_menu_id !== null ||
      Boolean(bannerForm.starts_at) ||
      Boolean(bannerForm.ends_at) ||
      bannerForm.is_active === false ||
      Boolean(bannerImageFile));

  const hasVoucherDraft =
    !editingVoucher &&
    (voucherForm.code.trim() !== "" ||
      voucherForm.name.trim() !== "" ||
      voucherForm.type !== "fixed" ||
      voucherForm.value !== 10000 ||
      Number(voucherForm.min_order_amount ?? 0) !== 50000 ||
      voucherForm.max_discount !== null ||
      voucherForm.usage_limit !== null ||
      Boolean(voucherForm.starts_at) ||
      Boolean(voucherForm.ends_at) ||
      voucherForm.is_active === false);

  const handleResetBannerDraft = () => {
    clearFormDraft(NEW_BANNER_DRAFT_KEY);
    resetBannerImageState();
    setBannerForm({ ...EMPTY_BANNER_FORM, sort_order: banners.length + 1 });
  };

  const handleResetVoucherDraft = () => {
    clearFormDraft(NEW_VOUCHER_DRAFT_KEY);
    setVoucherForm(EMPTY_VOUCHER_FORM);
  };

  const saveBannerMutation = useMutation({
    mutationFn: async () => {
      if (!effectiveBannerPreviewUrl) {
        throw new Error("Unggah gambar banner terlebih dahulu.");
      }

      const scheduleError = validateScheduleRange(bannerForm.starts_at, bannerForm.ends_at);
      if (scheduleError) {
        throw new Error(scheduleError);
      }

      const payload: PromoBannerPayload = {
        ...bannerForm,
        title: bannerForm.title.trim(),
        subtitle: editingBanner?.subtitle ?? null,
        badge_text: editingBanner?.badge_text ?? null,
        image_path: bannerImageFile
          ? (editingBanner?.image_path ?? null)
          : removeBannerImage
            ? null
            : (editingBanner?.image_path ?? null),
        voucher_code: bannerForm.voucher_code?.trim().toUpperCase() || null,
        starts_at: fromDatetimeLocalValue(bannerForm.starts_at),
        ends_at: fromDatetimeLocalValue(bannerForm.ends_at),
        is_active: Boolean(bannerForm.is_active),
      };

      const saved = editingBanner
        ? await updatePromoBanner(editingBanner.id, payload)
        : await createPromoBanner(payload);

      if (bannerImageFile) {
        try {
          return await uploadPromoBannerImage(saved.id, bannerImageFile);
        } catch (uploadErr) {
          // Promote newly created banner to edit mode so retrying never duplicates it.
          setEditingBanner(saved);
          void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
          throw uploadErr;
        }
      }

      return saved;
    },
    onSuccess: () => {
      const wasEditing = Boolean(editingBanner);
      toast.success(wasEditing ? "Banner promo diperbarui" : "Banner promo ditambahkan");
      if (!wasEditing) {
        clearFormDraft(NEW_BANNER_DRAFT_KEY);
      }
      setEditingBanner(null);
      resetBannerImageState();
      setBannerForm({ ...EMPTY_BANNER_FORM, sort_order: banners.length + 1 });
      setBannerDrawerOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
    },
    onError: (err) => {
      const message =
        err instanceof Error && !("response" in err) ? err.message : toApiError(err).message;
      toast.error(message);
    },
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

  const reorderBannerMutation = useMutation({
    mutationFn: async ({ index, direction }: { index: number; direction: -1 | 1 }) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= banners.length) return;

      const reordered = [...banners];
      const [moved] = reordered.splice(index, 1);
      if (!moved) return;
      reordered.splice(targetIndex, 0, moved);

      // Update only rows whose 1-based order changes so duplicate legacy sort_order values self-heal.
      const updates = reordered
        .map((banner, idx) => ({ banner, nextOrder: idx + 1 }))
        .filter(({ banner, nextOrder }) => banner.sort_order !== nextOrder);

      await Promise.all(
        updates.map(({ banner, nextOrder }) =>
          updatePromoBanner(banner.id, { sort_order: nextOrder }),
        ),
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "promo-banners"] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const saveVoucherMutation = useMutation({
    mutationFn: () => {
      const scheduleError = validateScheduleRange(voucherForm.starts_at, voucherForm.ends_at);
      if (scheduleError) {
        throw new Error(scheduleError);
      }

      const payload: VoucherPayload = {
        ...voucherForm,
        code: voucherForm.code.trim().toUpperCase(),
        name: voucherForm.name.trim(),
        description: voucherForm.description?.trim() || null,
        min_order_amount: Number(voucherForm.min_order_amount ?? 0),
        max_discount:
          voucherForm.type === "percent" && voucherForm.max_discount
            ? Number(voucherForm.max_discount)
            : null,
        usage_limit: voucherForm.usage_limit ? Number(voucherForm.usage_limit) : null,
        starts_at: fromDatetimeLocalValue(voucherForm.starts_at),
        ends_at: fromDatetimeLocalValue(voucherForm.ends_at),
        is_active: Boolean(voucherForm.is_active),
      };
      return editingVoucher ? updateVoucher(editingVoucher.id, payload) : createVoucher(payload);
    },
    onSuccess: () => {
      const wasEditing = Boolean(editingVoucher);
      toast.success(wasEditing ? "Kode voucher diperbarui" : "Kode voucher dibuat");
      if (!wasEditing) {
        clearFormDraft(NEW_VOUCHER_DRAFT_KEY);
      }
      setVoucherForm(EMPTY_VOUCHER_FORM);
      closeVoucherDrawer();
      void queryClient.invalidateQueries({ queryKey: ["admin", "vouchers"] });
    },
    onError: (err) => {
      const message =
        err instanceof Error && !("response" in err) ? err.message : toApiError(err).message;
      toast.error(message);
    },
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

  const openCreateBanner = () => {
    const draft = readFormDraft<PromoBannerPayload>(NEW_BANNER_DRAFT_KEY);
    setEditingBanner(null);
    setBannerForm({
      ...EMPTY_BANNER_FORM,
      sort_order: banners.length + 1,
      ...draft,
    });
    setBannerDrawerOpen(true);
  };

  const openEditBanner = (b: PromoBannerDto) => {
    setEditingBanner(b);
    resetBannerImageState();
    setBannerForm({
      title: b.title,
      subtitle: b.subtitle ?? "",
      badge_text: b.badge_text ?? "",
      image_path: b.image_path ?? null,
      target_menu_id: b.target_menu_id ?? null,
      voucher_code: b.voucher_code ?? "",
      sort_order: b.sort_order,
      starts_at: toDatetimeLocalValue(b.starts_at),
      ends_at: toDatetimeLocalValue(b.ends_at),
      is_active: b.is_active,
    });
    setBannerDrawerOpen(true);
  };

  const openCreateVoucher = () => {
    const draft = readFormDraft<VoucherPayload>(NEW_VOUCHER_DRAFT_KEY);
    setEditingVoucher(null);
    setVoucherForm({
      ...EMPTY_VOUCHER_FORM,
      ...draft,
    });
    setVoucherDrawerOpen(true);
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
      starts_at: toDatetimeLocalValue(v.starts_at),
      ends_at: toDatetimeLocalValue(v.ends_at),
      is_active: v.is_active,
    });
    setVoucherDrawerOpen(true);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased">
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar greeting="Promo & Voucher" userName={user?.name} userRole={user?.role} />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Top Bar: Tabs + Primary Action */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-[10px] bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <button
                  type="button"
                  onClick={() => setActiveTab("banners")}
                  className={`flex h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13px] font-medium whitespace-nowrap transition ${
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
                  className={`flex h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13px] font-medium whitespace-nowrap transition ${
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
                className="flex h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <Plus className="size-4" />
                <span>{activeTab === "banners" ? "Tambah Banner" : "Buat Voucher"}</span>
              </button>
            </div>

            {activeTab === "banners" ? (
              <section className="overflow-hidden rounded-[16px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="border-b border-black/[0.05] px-5 py-4">
                  <h2 className="text-[15px] font-semibold text-[#09090B]">
                    Banner Promo Self-Order QR
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#71717A]">
                    Banner aktif tampil langsung di halaman menu pelanggan untuk outlet{" "}
                    {currentOutlet?.name ?? "aktif"}.
                    {activeBannerCount > 5 && (
                      <span className="ml-1.5 text-[#52525B]">
                        · {activeBannerCount} banner aktif (disarankan maks. 5 agar efektif di QR)
                      </span>
                    )}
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
                    <table className="w-full min-w-[660px] text-left">
                      <thead>
                        <tr className="border-b border-black/[0.04] text-[11px] font-semibold tracking-wider whitespace-nowrap text-[#A1A1AA] uppercase">
                          <th className="px-5 py-3">Banner</th>
                          <th className="px-4 py-3">Kode Voucher</th>
                          <th className="px-4 py-3">Target Menu</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.04] text-[13px]">
                        {banners.map((banner, index) => {
                          const scheduleHint = formatScheduleHint(banner.starts_at, banner.ends_at);
                          const isFirst = index === 0;
                          const isLast = index === banners.length - 1;
                          return (
                            <tr key={banner.id} className="transition hover:bg-[#FAFAFA]">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="relative h-11 w-[106px] shrink-0 overflow-hidden rounded-[8px] bg-[#F4F5F7]">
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
                                    <p className="truncate text-[12px] text-[#A1A1AA]">
                                      {banner.image_url
                                        ? scheduleHint || "Tampil di menu QR"
                                        : "Belum ada gambar · disembunyikan di QR"}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-[12.5px] whitespace-nowrap text-[#18181B]">
                                {banner.voucher_code || "—"}
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap text-[#52525B]">
                                {banner.target_menu_name || "Semua Menu"}
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  onClick={() => toggleBannerMutation.mutate(banner)}
                                  className={`cursor-pointer text-[12.5px] font-medium whitespace-nowrap transition hover:underline ${
                                    banner.is_active ? "text-[#18181B]" : "text-[#A1A1AA]"
                                  }`}
                                >
                                  {banner.is_active ? "Aktif" : "Nonaktif"}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1">
                                  {banners.length > 1 && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isFirst || reorderBannerMutation.isPending}
                                        onClick={() =>
                                          reorderBannerMutation.mutate({ index, direction: -1 })
                                        }
                                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                                        aria-label={`Naikkan urutan ${banner.title}`}
                                      >
                                        <ArrowUp className="size-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isLast || reorderBannerMutation.isPending}
                                        onClick={() =>
                                          reorderBannerMutation.mutate({ index, direction: 1 })
                                        }
                                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                                        aria-label={`Turunkan urutan ${banner.title}`}
                                      >
                                        <ArrowDown className="size-3.5" />
                                      </button>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openEditBanner(banner)}
                                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B]"
                                    aria-label={`Edit ${banner.title}`}
                                  >
                                    <Pencil className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteBannerMutation.mutate(banner.id)}
                                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-rose-50 hover:text-[#DC2626]"
                                    aria-label={`Hapus ${banner.title}`}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ) : (
              <section className="overflow-hidden rounded-[16px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="border-b border-black/[0.05] px-5 py-4">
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
                    <table className="w-full min-w-[660px] text-left">
                      <thead>
                        <tr className="border-b border-black/[0.04] text-[11px] font-semibold tracking-wider whitespace-nowrap text-[#A1A1AA] uppercase">
                          <th className="px-5 py-3">Kode & Nama</th>
                          <th className="px-4 py-3">Nilai Diskon</th>
                          <th className="px-4 py-3">Min. Transaksi</th>
                          <th className="px-4 py-3">Pemakaian</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.04] text-[13px]">
                        {vouchers.map((v) => {
                          const scheduleHint = formatScheduleHint(v.starts_at, v.ends_at);
                          return (
                            <tr key={v.id} className="transition hover:bg-[#FAFAFA]">
                              <td className="px-5 py-3.5">
                                <p className="font-mono text-[13px] font-semibold text-[#09090B]">
                                  {v.code}
                                </p>
                                <p className="text-[12px] text-[#71717A]">
                                  {v.name}
                                  {scheduleHint ? ` · ${scheduleHint}` : ""}
                                </p>
                              </td>
                              <td className="px-4 py-3.5 font-mono font-medium whitespace-nowrap text-[#09090B] tabular-nums">
                                {v.type === "percent"
                                  ? `${v.value}%${v.max_discount ? ` (maks ${formatRupiah(v.max_discount)})` : ""}`
                                  : formatRupiah(v.value)}
                              </td>
                              <td className="px-4 py-3.5 font-mono whitespace-nowrap text-[#52525B] tabular-nums">
                                {formatRupiah(Number(v.min_order_amount ?? 0))}
                              </td>
                              <td className="px-4 py-3.5 font-mono whitespace-nowrap text-[#52525B] tabular-nums">
                                {Number(v.used_count ?? 0)} / {v.usage_limit ?? "∞"}
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  onClick={() => toggleVoucherMutation.mutate(v)}
                                  className={`cursor-pointer text-[12.5px] font-medium whitespace-nowrap transition hover:underline ${
                                    v.is_active ? "text-[#18181B]" : "text-[#A1A1AA]"
                                  }`}
                                >
                                  {v.is_active ? "Aktif" : "Nonaktif"}
                                </button>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditVoucher(v)}
                                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B]"
                                    aria-label={`Edit ${v.code}`}
                                  >
                                    <Pencil className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteVoucherMutation.mutate(v.id)}
                                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-rose-50 hover:text-[#DC2626]"
                                    aria-label={`Hapus ${v.code}`}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Banner Promo Right Drawer */}
      <RightOverlayDrawer
        isOpen={bannerDrawerOpen}
        onClose={closeBannerDrawer}
        title={editingBanner ? "Edit Banner Promo" : "Tambah Banner Promo"}
        subtitle="Tampilkan promo dan kode voucher di halaman QR pelanggan"
        icon={<ImageIcon className="h-4 w-4" />}
        maxWidthClassName="max-w-[500px]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveBannerMutation.mutate();
          }}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6"
        >
          {/* Full-Image Banner Upload & 1:1 QR Preview */}
          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[#27272A]">Gambar Banner</label>
            <ImageUploadDropzone
              previewUrl={effectiveBannerPreviewUrl}
              label="Unggah desain banner"
              helperText="1200×500 px · JPG, PNG, WEBP (maks. 5 MB)"
              className="aspect-[12/5] h-auto"
              disabled={saveBannerMutation.isPending}
              onFileSelect={(file) => {
                setBannerImageFile(file);
                setLocalPreviewUrl(URL.createObjectURL(file));
                setRemoveBannerImage(false);
              }}
              onRemove={() => {
                setBannerImageFile(null);
                setLocalPreviewUrl(null);
                setRemoveBannerImage(true);
              }}
            />
            <p className="text-[11.5px] text-[#A1A1AA]">
              Banner tampil penuh sebagai gambar di halaman QR pelanggan tanpa teks tambahan.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[#27272A]">Nama Banner</label>
            <input
              type="text"
              required
              value={bannerForm.title}
              onChange={(e) => setBannerForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Contoh: Promo Makan Siang Oktober"
              className={SOFT_INPUT_CLASS}
            />
            <p className="text-[11.5px] text-[#A1A1AA]">
              Hanya untuk daftar admin dan teks alternatif gambar.
            </p>
          </div>

          <SelectField
            label="Tautkan Kode Voucher"
            value={bannerForm.voucher_code ? bannerForm.voucher_code : NONE_OPTION_VALUE}
            onValueChange={(value) =>
              setBannerForm((p) => ({
                ...p,
                voucher_code: value === NONE_OPTION_VALUE ? "" : value,
              }))
            }
            options={[
              { value: NONE_OPTION_VALUE, label: "Tanpa kode voucher" },
              ...voucherOptions.map((opt) => ({ value: opt.code, label: opt.label })),
            ]}
            className={SELECT_FIELD_CLASS}
            triggerClassName={SOFT_SELECT_TRIGGER_CLASS}
          />

          <SelectField
            label="Menu Tujuan Saat Diklik"
            value={
              bannerForm.target_menu_id ? String(bannerForm.target_menu_id) : NONE_OPTION_VALUE
            }
            onValueChange={(value) =>
              setBannerForm((p) => ({
                ...p,
                target_menu_id: value === NONE_OPTION_VALUE ? null : Number(value),
              }))
            }
            options={[
              { value: NONE_OPTION_VALUE, label: "Tidak ada (hanya info / salin voucher)" },
              ...menus.map((m) => ({ value: String(m.id), label: m.name })),
            ]}
            className={SELECT_FIELD_CLASS}
            triggerClassName={SOFT_SELECT_TRIGGER_CLASS}
          />

          {/* Schedule Dates */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DateTimeField
              label="Mulai Tayang"
              value={bannerForm.starts_at ?? ""}
              defaultHour={0}
              defaultMinute={0}
              onChange={(value) => setBannerForm((p) => ({ ...p, starts_at: value }))}
            />
            <DateTimeField
              label="Selesai Tayang"
              value={bannerForm.ends_at ?? ""}
              defaultHour={23}
              defaultMinute={59}
              onChange={(value) => setBannerForm((p) => ({ ...p, ends_at: value }))}
            />
          </div>
          <p className="-mt-2 text-[11.5px] text-[#A1A1AA]">
            Kosongkan jadwal jika banner berlaku terus sampai dinonaktifkan.
          </p>

          {/* Status Segmented Toggle */}
          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[#27272A]">Status Tayang</label>
            <div className="grid grid-cols-2 rounded-[10px] bg-[#F4F5F7] p-1">
              <button
                type="button"
                onClick={() => setBannerForm((p) => ({ ...p, is_active: true }))}
                className={`h-[34px] cursor-pointer rounded-[8px] text-[12.5px] font-medium whitespace-nowrap transition ${
                  bannerForm.is_active
                    ? "bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                onClick={() => setBannerForm((p) => ({ ...p, is_active: false }))}
                className={`h-[34px] cursor-pointer rounded-[8px] text-[12.5px] font-medium whitespace-nowrap transition ${
                  !bannerForm.is_active
                    ? "bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Draft
              </button>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-black/[0.06] pt-4">
            <div>
              {hasBannerDraft && (
                <button
                  type="button"
                  onClick={handleResetBannerDraft}
                  disabled={saveBannerMutation.isPending}
                  className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-[#71717A] transition hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Draft</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeBannerDrawer}
                disabled={saveBannerMutation.isPending}
                className="h-[38px] shrink-0 cursor-pointer rounded-[10px] bg-[#F4F5F7] px-4 text-[13px] font-medium whitespace-nowrap text-[#3F3F46] transition hover:bg-[#E4E4E7] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saveBannerMutation.isPending}
                className="flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-5 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <span>{saveBannerMutation.isPending ? "Menyimpan..." : "Simpan Banner"}</span>
              </button>
            </div>
          </div>
        </form>
      </RightOverlayDrawer>

      {/* Voucher Right Drawer */}
      <RightOverlayDrawer
        isOpen={voucherDrawerOpen}
        onClose={closeVoucherDrawer}
        title={editingVoucher ? "Edit Kode Voucher" : "Buat Kode Voucher"}
        subtitle="Atur potongan harga untuk keranjang QR dan kasir POS"
        icon={<TicketPercent className="h-4 w-4" />}
        maxWidthClassName="max-w-[500px]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveVoucherMutation.mutate();
          }}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#27272A]">Kode Voucher</label>
              <input
                type="text"
                required
                value={voucherForm.code}
                onChange={(e) =>
                  setVoucherForm((p) => ({
                    ...p,
                    code: e.target.value.toUpperCase().replace(/\s+/g, ""),
                  }))
                }
                placeholder="JAMEJA15"
                className={`${SOFT_INPUT_CLASS} font-mono uppercase`}
              />
            </div>
            <SelectField
              label="Tipe Diskon"
              value={voucherForm.type}
              onValueChange={(value) =>
                setVoucherForm((p) => ({
                  ...p,
                  type: value as "fixed" | "percent",
                }))
              }
              options={[
                { value: "fixed", label: "Potongan Nominal (Rp)" },
                { value: "percent", label: "Potongan Persen (%)" },
              ]}
              className={SELECT_FIELD_CLASS}
              triggerClassName={SOFT_SELECT_TRIGGER_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[#27272A]">Nama Promo</label>
            <input
              type="text"
              required
              value={voucherForm.name}
              onChange={(e) => setVoucherForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Diskon Makan Siang"
              className={SOFT_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#27272A]">
                {voucherForm.type === "percent" ? "Persentase (%)" : "Nominal (Rp)"}
              </label>
              <input
                type="number"
                required
                min={1}
                max={voucherForm.type === "percent" ? 100 : undefined}
                value={voucherForm.value}
                onChange={(e) => setVoucherForm((p) => ({ ...p, value: Number(e.target.value) }))}
                className={`${SOFT_INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#27272A]">
                Min. Transaksi (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={voucherForm.min_order_amount ?? 0}
                onChange={(e) =>
                  setVoucherForm((p) => ({ ...p, min_order_amount: Number(e.target.value) }))
                }
                className={`${SOFT_INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
          </div>

          {/* Real-time Discount Simulation */}
          <p className="-mt-2 text-[12px] text-[#71717A] tabular-nums">
            Simulasi belanja {formatRupiah(voucherSimulation.subtotal)} → potongan{" "}
            <span className="font-medium text-[#18181B]">
              {formatRupiah(voucherSimulation.discount)}
            </span>{" "}
            → bayar {formatRupiah(voucherSimulation.finalTotal)}
            {voucherSimulation.capped ? " (kena batas maks. diskon)" : ""}
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {voucherForm.type === "percent" && (
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#27272A]">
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
                  placeholder="Tanpa batas"
                  className={`${SOFT_INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#27272A]">Kuota Pakai</label>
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
                className={`${SOFT_INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
          </div>

          {/* Schedule Dates */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DateTimeField
              label="Mulai Berlaku"
              value={voucherForm.starts_at ?? ""}
              defaultHour={0}
              defaultMinute={0}
              onChange={(value) => setVoucherForm((p) => ({ ...p, starts_at: value }))}
            />
            <DateTimeField
              label="Berakhir"
              value={voucherForm.ends_at ?? ""}
              defaultHour={23}
              defaultMinute={59}
              onChange={(value) => setVoucherForm((p) => ({ ...p, ends_at: value }))}
            />
          </div>
          <p className="-mt-2 text-[11.5px] text-[#A1A1AA]">
            Kosongkan tanggal jika voucher berlaku tanpa batas waktu.
          </p>

          {/* Status Segmented Toggle */}
          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[#27272A]">Status Voucher</label>
            <div className="grid grid-cols-2 rounded-[10px] bg-[#F4F5F7] p-1">
              <button
                type="button"
                onClick={() => setVoucherForm((p) => ({ ...p, is_active: true }))}
                className={`h-[34px] cursor-pointer rounded-[8px] text-[12.5px] font-medium whitespace-nowrap transition ${
                  voucherForm.is_active
                    ? "bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                onClick={() => setVoucherForm((p) => ({ ...p, is_active: false }))}
                className={`h-[34px] cursor-pointer rounded-[8px] text-[12.5px] font-medium whitespace-nowrap transition ${
                  !voucherForm.is_active
                    ? "bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                Draft
              </button>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-black/[0.06] pt-4">
            <div>
              {hasVoucherDraft && (
                <button
                  type="button"
                  onClick={handleResetVoucherDraft}
                  disabled={saveVoucherMutation.isPending}
                  className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-[#71717A] transition hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Draft</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeVoucherDrawer}
                disabled={saveVoucherMutation.isPending}
                className="h-[38px] shrink-0 cursor-pointer rounded-[10px] bg-[#F4F5F7] px-4 text-[13px] font-medium whitespace-nowrap text-[#3F3F46] transition hover:bg-[#E4E4E7] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saveVoucherMutation.isPending}
                className="flex h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-5 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                }}
              >
                <span>{saveVoucherMutation.isPending ? "Menyimpan..." : "Simpan Voucher"}</span>
              </button>
            </div>
          </div>
        </form>
      </RightOverlayDrawer>
    </div>
  );
}
