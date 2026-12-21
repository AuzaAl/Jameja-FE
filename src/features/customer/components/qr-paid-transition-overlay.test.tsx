import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QrPaidTransitionOverlay } from "@/features/customer/components/qr-paid-transition-overlay";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

describe("QrPaidTransitionOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replaceMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows confirmation copy and redirects automatically to receipt page", () => {
    render(
      <QrPaidTransitionOverlay
        isVisible
        amountRp={80000}
        redirectHref="/m/jameja-pusat/IND-01/bayar/success"
        redirectDelayMs={1750}
      />,
    );

    expect(screen.getByText("Pembayaran Berhasil")).toBeInTheDocument();
    expect(
      screen.getByText("Pembayaran sebesar Rp 80.000 sudah diterima lunas"),
    ).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1750);
    });
    expect(replaceMock).toHaveBeenCalledWith("/m/jameja-pusat/IND-01/bayar/success");
  });

  it("lets customer tap immediately to skip waiting", () => {
    render(
      <QrPaidTransitionOverlay
        isVisible
        amountRp={80000}
        redirectHref="/m/jameja-pusat/IND-01/bayar/success"
      />,
    );

    fireEvent.click(screen.getByRole("status"));
    expect(replaceMock).toHaveBeenCalledWith("/m/jameja-pusat/IND-01/bayar/success");
  });
});
