"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  UtensilsCrossed,
  Users,
  User,
  CreditCard,
  Pause,
  Split,
  Percent,
  FileText,
  Phone,
  MapPin,
  UserCheck,
  Clock,
  ShoppingBag,
  Bike,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { OrderItemRow } from "@/components/shared/order-item-row";
import {
  BillSummaryBreakdown,
  type BillExtraRow,
} from "@/components/shared/bill-summary-breakdown";
import { FulfilmentSegmentedControl, type FulfilmentType, KotAlertStrip } from "./pos-ui-kit";
import type { OrderTotals, PosActiveModal } from "../utils/order-calculations";
import type { FloorTable, OrderItem } from "../types";

interface OrderCartDockProps {
  fulfilment: FulfilmentType;
  onFulfilmentChange: (val: FulfilmentType) => void;
  selectedTable: FloorTable | null;
  currentOrderCode: string;
  guestCount: number;
  onGuestCountChange: (updater: (prev: number) => number) => void;
  guestName: string;
  onSaveGuestName: (name: string) => void;
  pickupContact: string;
  onSavePickupContact: (contact: string) => void;
  deliveryAddress: string;
  onSaveDeliveryAddress: (addr: string) => void;
  orderItems: OrderItem[];
  onClearItems: () => void;
  onFocusSearch: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onSaveItemNote: (itemId: string, note: string) => void;
  discountPercent: number;
  serviceChargePercent?: number;
  taxPercent?: number;
  totals: OrderTotals;
  activeModal: PosActiveModal;
  onOpenModal: (modal: PosActiveModal) => void;
  onCharge: () => void;
  ctaLabel?: string;
  isSubmitting?: boolean;
}

export function OrderCartDock({
  fulfilment,
  onFulfilmentChange,
  selectedTable,
  currentOrderCode,
  guestCount,
  onGuestCountChange,
  guestName,
  onSaveGuestName,
  pickupContact,
  onSavePickupContact,
  deliveryAddress,
  onSaveDeliveryAddress,
  orderItems,
  onClearItems,
  onFocusSearch,
  onUpdateQty,
  onRemoveItem,
  onSaveItemNote,
  discountPercent,
  serviceChargePercent = 0,
  taxPercent = 0,
  totals,
  activeModal,
  onOpenModal,
  onCharge,
  ctaLabel,
  isSubmitting = false,
}: OrderCartDockProps) {
  const [isEditingGuestDetails, setIsEditingGuestDetails] = useState(false);
  const [guestDetailInput, setGuestDetailInput] = useState("");
  const [isEditingPickupContact, setIsEditingPickupContact] = useState(false);
  const [pickupContactInput, setPickupContactInput] = useState("");
  const [isEditingDeliveryAddress, setIsEditingDeliveryAddress] = useState(false);
  const [deliveryAddressInput, setDeliveryAddressInput] = useState("");
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  const formatCartMoney = (amount: number) => {
    return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
  };

  const extraRows: BillExtraRow[] = [];
  if (fulfilment === "Pickup") {
    extraRows.push({
      label: "Packaging",
      value: formatCartMoney(totals.packagingFee),
    });
  } else if (fulfilment === "Delivery") {
    extraRows.push({
      label: "Delivery fee",
      value: formatCartMoney(totals.deliveryFee),
    });
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-[#E4E4E7] bg-white select-none md:w-[340px] md:border-t-0 md:border-l lg:w-[360px] xl:w-[400px] dark:border-zinc-800 dark:bg-zinc-950">
      {/* 1. Header */}
      <div className="p-5 pb-3">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[length:var(--fs-pos-panel-title)] font-bold tracking-[-0.02em] text-[#09090B] dark:text-zinc-100">
            Current order
          </h3>
          <button
            type="button"
            onClick={() => onOpenModal("quick-view")}
            title="Lihat Quick-View Order Drawer"
            className="cursor-pointer rounded-full bg-[#F4F4F6] px-2.5 py-0.5 font-mono text-[length:var(--fs-pos-2xs)] font-bold text-[#09090B] transition hover:bg-[#EFF6FF] hover:text-[#2563EB] dark:bg-zinc-800 dark:text-zinc-300"
          >
            {currentOrderCode}
          </button>
        </div>

        <FulfilmentSegmentedControl
          value={fulfilment}
          onChange={(val) => {
            onFulfilmentChange(val);
            toast.info(`Mode fulfilment diubah ke ${val}.`);
          }}
        />

        {/* Fulfilment Metadata */}
        <div className="mt-3 flex items-center gap-3 text-[length:var(--fs-pos-xs)] text-[#71717A] dark:text-zinc-300">
          {fulfilment === "Dine In" && (
            <>
              <span className="inline-flex items-center gap-1 font-medium">
                <UtensilsCrossed className="size-3.5 text-[#71717A]" />
                <span>Table {selectedTable?.number || "T-04"}</span>
              </span>

              <span className="group/guests inline-flex items-center gap-1 font-medium">
                <Users className="size-3.5 text-[#71717A]" />
                <button
                  type="button"
                  onClick={() => onGuestCountChange((g) => (g > 1 ? g - 1 : 1))}
                  aria-label="Kurangi jumlah tamu"
                  className="hidden text-zinc-400 group-hover/guests:inline hover:text-zinc-800"
                >
                  -
                </button>
                <span className="tabular-nums">{guestCount} guests</span>
                <button
                  type="button"
                  onClick={() => onGuestCountChange((g) => g + 1)}
                  aria-label="Tambah jumlah tamu"
                  className="hidden text-zinc-400 group-hover/guests:inline hover:text-zinc-800"
                >
                  +
                </button>
              </span>

              <span className="inline-flex items-center gap-1 font-medium">
                <User className="size-3.5 text-[#71717A]" />
                <span>{selectedTable?.serverName || "Ana R."}</span>
              </span>
            </>
          )}

          {fulfilment === "Pickup" && (
            <>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="size-3.5 text-[#71717A]" />
                <span>Ready in 15 min</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShoppingBag className="size-3.5 text-[#71717A]" />
                <span>Counter pickup</span>
              </span>
            </>
          )}

          {fulfilment === "Delivery" && (
            <>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="size-3.5 text-[#71717A]" />
                <span>Ready in 15 min</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Bike className="size-3.5 text-[#71717A]" />
                <span>Kurir · ETA 25 mnt</span>
              </span>
            </>
          )}
        </div>

        {/* Walk-in / Pickup / Delivery secondary row */}
        {fulfilment === "Dine In" && (
          <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
              <UserCheck className="size-3.5" />
              <span className="font-medium">{guestName}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingGuestDetails((prev) => !prev)}
              className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
            >
              {isEditingGuestDetails ? "Tutup" : "Add details"}
            </button>
          </div>
        )}

        {fulfilment === "Pickup" && (
          <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
              <Phone className="size-3.5" />
              <span className="font-medium">{pickupContact}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingPickupContact((prev) => !prev)}
              className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
            >
              {isEditingPickupContact ? "Tutup" : "Add contact"}
            </button>
          </div>
        )}

        {fulfilment === "Delivery" && (
          <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs dark:border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[#71717A] dark:text-zinc-400">
              <MapPin className="size-3.5" />
              <span className="font-medium">{deliveryAddress}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingDeliveryAddress((prev) => !prev)}
              className="font-medium text-blue-600 transition hover:underline dark:text-blue-400"
            >
              {isEditingDeliveryAddress ? "Tutup" : "Add address"}
            </button>
          </div>
        )}

        {isEditingGuestDetails && (
          <div className="border-specular-neutral mt-2 rounded-lg bg-[#F8FAFC] p-2 dark:bg-zinc-900">
            <input
              type="text"
              value={guestDetailInput}
              onChange={(e) => setGuestDetailInput(e.target.value)}
              placeholder="Nama / Nomor HP tamu / VIP ID"
              className="border-specular-neutral h-7 w-full rounded bg-white px-2 text-xs text-[#09090B] dark:bg-card dark:text-zinc-100"
              onKeyDown={(e) => {
                if (e.key === "Enter" && guestDetailInput.trim()) {
                  onSaveGuestName(guestDetailInput.trim());
                  setIsEditingGuestDetails(false);
                }
              }}
            />
            <div className="mt-1.5 flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditingGuestDetails(false)}
                className="px-2 py-0.5 text-[11px] text-[#71717A]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (guestDetailInput.trim()) onSaveGuestName(guestDetailInput.trim());
                  setIsEditingGuestDetails(false);
                }}
                className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
              >
                Simpan
              </button>
            </div>
          </div>
        )}

        {isEditingPickupContact && (
          <div className="border-specular-neutral mt-2 rounded-lg bg-[#F8FAFC] p-2 dark:bg-zinc-900">
            <input
              type="text"
              value={pickupContactInput}
              onChange={(e) => setPickupContactInput(e.target.value)}
              placeholder="Nama & Nomor HP Pemesan (misal John Doe · 0812...)"
              className="border-specular-neutral h-7 w-full rounded bg-white px-2 text-xs text-[#09090B] dark:bg-card dark:text-zinc-100"
              onKeyDown={(e) => {
                if (e.key === "Enter" && pickupContactInput.trim()) {
                  onSavePickupContact(pickupContactInput.trim());
                  setIsEditingPickupContact(false);
                }
              }}
            />
            <div className="mt-1.5 flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditingPickupContact(false)}
                className="px-2 py-0.5 text-[11px] text-[#71717A]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pickupContactInput.trim()) onSavePickupContact(pickupContactInput.trim());
                  setIsEditingPickupContact(false);
                }}
                className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
              >
                Simpan
              </button>
            </div>
          </div>
        )}

        {isEditingDeliveryAddress && (
          <div className="border-specular-neutral mt-2 rounded-lg bg-[#F8FAFC] p-2 dark:bg-zinc-900">
            <input
              type="text"
              value={deliveryAddressInput}
              onChange={(e) => setDeliveryAddressInput(e.target.value)}
              placeholder="Alamat pengantaran lengkap (misal Jl. Senopati No. 42)"
              className="border-specular-neutral h-7 w-full rounded bg-white px-2 text-xs text-[#09090B] dark:bg-card dark:text-zinc-100"
              onKeyDown={(e) => {
                if (e.key === "Enter" && deliveryAddressInput.trim()) {
                  onSaveDeliveryAddress(deliveryAddressInput.trim());
                  setIsEditingDeliveryAddress(false);
                }
              }}
            />
            <div className="mt-1.5 flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditingDeliveryAddress(false)}
                className="px-2 py-0.5 text-[11px] text-[#71717A]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deliveryAddressInput.trim())
                    onSaveDeliveryAddress(deliveryAddressInput.trim());
                  setIsEditingDeliveryAddress(false);
                }}
                className="rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-semibold text-white"
              >
                Simpan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. KOT Alert Strip */}
      <div className="px-4 pt-3 pb-1">
        <KotAlertStrip hint={fulfilment === "Dine In" ? "Prints on charge" : "Prints on send"} />
      </div>

      {/* 3. Items Subheader */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#F1F5F9] px-4 dark:border-zinc-800">
        <span className="text-[length:var(--fs-pos-xs)] font-normal text-[#71717A] tabular-nums dark:text-zinc-400">
          {orderItems.length} items
        </span>

        <div className="flex items-center gap-1.5">
          {orderItems.length > 0 && (
            <button
              type="button"
              onClick={onClearItems}
              className="h-7 px-2 text-[length:var(--fs-pos-2xs)] font-medium text-[#71717A] transition hover:text-rose-600"
            >
              Kosongkan
            </button>
          )}

          <Button
            type="button"
            variant="outline"
            size="micro"
            onClick={onFocusSearch}
            className="border-specular-neutral h-7 gap-1 rounded-lg bg-white px-2.5 text-[length:var(--fs-pos-xs)] font-semibold text-[#09090B] shadow-2xs hover:bg-[#F4F4F5] dark:bg-zinc-900 dark:text-zinc-100"
          >
            <Plus className="size-3.5" />
            <span>Add item</span>
          </Button>
        </div>
      </div>

      {/* 4. Items List */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {orderItems.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-4 py-8 text-center select-none">
            <div className="relative flex size-[140px] items-center justify-center">
              <Image
                src="/images/cat-chef-pointing.png"
                alt="Pesanan Masih Kosong"
                width={145}
                height={145}
                priority
                className="size-[145px] object-contain select-none"
              />
            </div>
            <h4 className="mt-4 text-[length:var(--fs-pos-empty-title)] font-semibold text-[#09090B] dark:text-zinc-100">
              Pesanan Masih Kosong
            </h4>
            <p className="mt-1.5 max-w-[320px] text-[length:var(--fs-pos-md)] leading-relaxed text-[#71717A] dark:text-zinc-400">
              Pilih hidangan pada katalog menu di sebelah kiri atau klik &apos;+ Add item&apos;
              untuk mulai mencatat pesanan meja ini.
            </p>
          </div>
        )}

        {/* Keep AnimatePresence mounted while empty so the first added dish also animates in. */}
        <div className={orderItems.length > 0 ? "flex flex-col gap-2.5" : undefined}>
          <AnimatePresence initial={false}>
            {orderItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout="position"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <OrderItemRow
                  name={item.name}
                  priceText={formatCartMoney(item.price * item.qty)}
                  imageUrl={item.thumbnail}
                  modifierText={item.modifiers?.map((m) => m.name).join(" · ")}
                  note={item.notes}
                  qty={item.qty}
                  onIncrease={() => onUpdateQty(item.id, 1)}
                  onDecrease={() => onUpdateQty(item.id, -1)}
                  onRemove={() => onRemoveItem(item.id)}
                  onAddNote={() => {
                    setEditingNoteItemId(item.id);
                    setEditingNoteText(item.notes || "");
                  }}
                >
                  {editingNoteItemId === item.id && (
                    <div className="border-specular-neutral mt-2.5 rounded-lg bg-[#F8FAFC] p-2.5 text-xs dark:bg-zinc-950">
                      <div className="flex items-center gap-1.5 font-semibold text-[#09090B] dark:text-zinc-100">
                        <FileText className="size-3 text-[#71717A]" />
                        <span>Kitchen Note</span>
                      </div>
                      <input
                        type="text"
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        placeholder="e.g. Extra spicy, less oil, separate sauce"
                        className="border-specular-neutral mt-1.5 h-7.5 w-full rounded bg-white px-2.5 text-xs text-[#09090B] shadow-2xs dark:bg-card dark:text-zinc-100"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            onSaveItemNote(item.id, editingNoteText.trim());
                            setEditingNoteItemId(null);
                          }
                        }}
                      />
                      <div className="mt-2 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingNoteItemId(null)}
                          className="px-2 py-0.5 text-xs text-[#71717A] hover:text-[#09090B]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSaveItemNote(item.id, editingNoteText.trim());
                            setEditingNoteItemId(null);
                          }}
                          className="rounded bg-[#09090B] px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs hover:bg-black/90"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  )}
                </OrderItemRow>

                {fulfilment === "Pickup" && idx === 2 && (
                  <div className="border-specular-neutral mt-2.5 rounded-[12px] bg-[#FAFAFA] p-3 text-xs shadow-2xs dark:bg-zinc-900/60">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#71717A] uppercase">
                      <FileText className="size-3.5 text-[#71717A]" />
                      <span>PICKUP NOTE</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#09090B] dark:text-zinc-200">
                      Customer arriving by car. Bag separately.
                    </p>
                  </div>
                )}

                {fulfilment === "Delivery" && idx === 2 && (
                  <div className="border-specular-neutral mt-2.5 rounded-[12px] bg-[#FAFAFA] p-3 text-xs shadow-2xs dark:bg-zinc-900/60">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#71717A] uppercase">
                      <FileText className="size-3.5 text-[#71717A]" />
                      <span>DELIVERY NOTE</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#09090B] dark:text-zinc-200">
                      Leave at reception. Call on arrival.
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 5. Summary & Actions */}
      <div className="border-t border-[#E5E7EB] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <BillSummaryBreakdown
          subtotal={totals.subtotal}
          discount={totals.discountAmount}
          discountLabel={`Member discount (${discountPercent}%)`}
          serviceCharge={fulfilment === "Dine In" ? totals.serviceCharge : undefined}
          serviceChargePercent={serviceChargePercent}
          extraRows={extraRows}
          tax={totals.tax}
          taxPercent={taxPercent}
          totalDue={totals.totalDue}
          formatMoney={formatCartMoney}
        />

        {/* Secondary Actions Toolbar */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onOpenModal("hold")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white text-[length:var(--fs-pos-xs)] font-semibold shadow-2xs transition dark:bg-card ${
              activeModal === "hold"
                ? "border-specular-status text-[#09090B] [--specular-color:#09090B] dark:text-white dark:[--specular-color:#FFFFFF]"
                : "border-specular-neutral text-[#0F172A] hover:bg-[#F4F4F5] dark:text-zinc-200 dark:hover:bg-zinc-800"
            }`}
          >
            <Pause
              className={`size-3 ${activeModal === "hold" ? "text-[#09090B]" : "text-[#71717A]"}`}
            />
            <span>Hold</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal("split")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white text-[length:var(--fs-pos-xs)] font-semibold shadow-2xs transition dark:bg-card ${
              activeModal === "split"
                ? "border-specular-status text-[#09090B] [--specular-color:#09090B] dark:text-white dark:[--specular-color:#FFFFFF]"
                : "border-specular-neutral text-[#0F172A] hover:bg-[#F4F4F5] dark:text-zinc-200 dark:hover:bg-zinc-800"
            }`}
          >
            <Split
              className={`size-3 ${activeModal === "split" ? "text-[#09090B]" : "text-[#71717A]"}`}
            />
            <span>Split</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal("discount")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-white text-[length:var(--fs-pos-xs)] font-semibold shadow-2xs transition dark:bg-card ${
              activeModal === "discount" || discountPercent > 0
                ? "border-specular-status text-[#09090B] [--specular-color:#09090B] dark:text-white dark:[--specular-color:#FFFFFF]"
                : "border-specular-neutral text-[#0F172A] hover:bg-[#F4F4F5] dark:text-zinc-200 dark:hover:bg-zinc-800"
            }`}
          >
            <Percent
              className={`size-3 ${
                activeModal === "discount" || discountPercent > 0
                  ? "text-[#09090B]"
                  : "text-[#71717A]"
              }`}
            />
            <span>{discountPercent > 0 ? `Discount (${discountPercent}%)` : "Discount"}</span>
          </button>
        </div>

        {/* Primary Transaction CTA */}
        <Button
          type="button"
          variant="obsidian"
          size="cta"
          disabled={isSubmitting}
          aria-disabled={totals.totalDue === 0}
          onClick={() => {
            if (totals.totalDue === 0) {
              toast.info("Tambahkan minimal 1 item sebelum mengirim pesanan.");
              return;
            }
            onCharge();
          }}
          className="border-specular-primary mt-3 h-[52px] w-full gap-2 rounded-[12px] text-[length:var(--fs-pos-cta)] font-bold tracking-[-0.015em] text-white shadow-md transition-all active:scale-[0.99]"
        >
          {fulfilment === "Pickup" ? (
            <>
              <ShoppingBag className="size-4.5 text-white" />
              <span>Charge &amp; complete {formatCartMoney(totals.totalDue)}</span>
            </>
          ) : fulfilment === "Delivery" ? (
            <>
              <Send className="size-4.5 text-white" />
              <span>Charge &amp; dispatch {formatCartMoney(totals.totalDue)}</span>
            </>
          ) : (
            <>
              <CreditCard className="size-4.5 text-white" />
              <span>
                {isSubmitting
                  ? "Mengirim ke Dapur..."
                  : (ctaLabel ?? `Kirim Pesanan (${formatCartMoney(totals.totalDue)})`)}
              </span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
