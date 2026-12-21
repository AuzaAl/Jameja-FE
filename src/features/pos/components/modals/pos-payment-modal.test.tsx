import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PosPaymentModal } from "@/features/pos/components/modals/pos-payment-modal";

describe("PosPaymentModal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs 2-step cash verification before calling API and auto-closes after success", async () => {
    const onConfirmPaid = vi.fn().mockResolvedValue(true);
    const onClose = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <PosPaymentModal
          isOpen
          onClose={onClose}
          orderCode="ORD-20261220-5HLD7M"
          tableLabel="Meja IND-01 · Dine In"
          guestInfo="Walk-in Guest · 2 Tamu"
          subtotalRp={80000}
          serviceChargePercent={0}
          serviceChargeAmountRp={0}
          taxPercent={0}
          taxAmountRp={0}
          roundingIncrement={0}
          roundingAmountRp={0}
          totalDueRp={80000}
          onConfirmPaid={onConfirmPaid}
        />
      </MotionConfig>,
    );

    expect(screen.getByText("Sisa Tagihan: Rp 80.000")).toBeInTheDocument();
    expect(screen.queryByText(/Service Charge/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/PB1 Restoran/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Pembulatan Tunai/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rp 100.000" }));
    expect(screen.getByText("Rp 20.000")).toBeInTheDocument();

    // Step 1 advances to Step 2 without calling API yet.
    fireEvent.click(screen.getByRole("button", { name: /Lanjut Verifikasi/i }));
    expect(onConfirmPaid).not.toHaveBeenCalled();

    expect(screen.getByText("Langkah 2 dari 2")).toBeInTheDocument();
    expect(screen.getByText("Verifikasi Pembayaran Tunai")).toBeInTheDocument();
    expect(screen.getByText("ORD-20261220-5HLD7M")).toBeInTheDocument();
    expect(screen.getByText("Saran pecahan: 1 lembar Rp 20.000")).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: /Konfirmasi Lunas/i });
    expect(confirmBtn).toBeDisabled();

    fireEvent.click(
      screen.getByRole("checkbox", { name: /Uang fisik sudah dihitung dan sesuai/i }),
    );
    expect(confirmBtn).toBeEnabled();

    await act(async () => {
      fireEvent.click(confirmBtn);
    });
    expect(onConfirmPaid).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "tunai",
        totalPaidRp: 80000,
        cashReceivedRp: 100000,
        changeRp: 20000,
      }),
    );

    expect(screen.getByText("Pembayaran Berhasil")).toBeInTheDocument();
    expect(screen.getByText("Kembalian Rp 20.000")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("preserves entered cash when going back with Ubah Nominal and flags suspiciously high cash", () => {
    render(
      <MotionConfig reducedMotion="always">
        <PosPaymentModal
          isOpen
          onClose={vi.fn()}
          subtotalRp={80000}
          totalDueRp={80000}
          onConfirmPaid={vi.fn()}
        />
      </MotionConfig>,
    );

    // 100000 + "0" = 1000000 (>= 5x of 80000)
    fireEvent.click(screen.getByRole("button", { name: "Rp 100.000" }));
    fireEvent.click(screen.getByRole("button", { name: "0" }));
    fireEvent.click(screen.getByRole("button", { name: /Lanjut Verifikasi/i }));

    expect(
      screen.getByText(/Nominal uang diterima jauh di atas total tagihan/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Rp 1.000.000")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Ubah Nominal/i }));
    expect(screen.getByText("Rp 1.000.000")).toBeInTheDocument();
  });

  it("defaults fee percentages to 0 when omitted", () => {
    render(<PosPaymentModal isOpen onClose={vi.fn()} subtotalRp={80000} onConfirmPaid={vi.fn()} />);

    expect(screen.getByText("Sisa Tagihan: Rp 80.000")).toBeInTheDocument();
    expect(screen.queryByText(/Service Charge/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/PB1 Restoran/i)).not.toBeInTheDocument();
  });

  it("keeps success screen open and runs onCloseTable on explicit click (Opsi A)", async () => {
    const onClose = vi.fn();
    const onCloseTable = vi.fn().mockResolvedValue(undefined);
    const onConfirmPaid = vi.fn().mockResolvedValue(true);

    render(
      <MotionConfig reducedMotion="always">
        <PosPaymentModal
          isOpen
          onClose={onClose}
          subtotalRp={80000}
          totalDueRp={80000}
          onCloseTable={onCloseTable}
          onConfirmPaid={onConfirmPaid}
        />
      </MotionConfig>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Uang Pas/i }));
    fireEvent.click(screen.getByRole("button", { name: /Lanjut Verifikasi/i }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Uang fisik sudah dihitung dan sesuai/i }),
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Konfirmasi Lunas/i }));
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Tutup Meja Sekarang/i }));
    });
    expect(onCloseTable).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
