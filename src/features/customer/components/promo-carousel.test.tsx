import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { QrPromoBannerDto } from "@/features/customer/api";
import { PromoCarousel } from "@/features/customer/components/promo-carousel";

function makePromos(total: number): QrPromoBannerDto[] {
  return Array.from({ length: total }, (_, idx) => ({
    id: idx + 1,
    outlet_id: 1,
    title: `Promo ${idx + 1}`,
    subtitle: null,
    badge_text: null,
    image_url: `https://example.com/promo-${idx + 1}.png`,
    target_menu_id: idx % 2 === 0 ? 10 + idx : null,
    voucher_code: idx % 2 === 1 ? `CODE${idx + 1}` : null,
    sort_order: idx + 1,
    is_active: true,
  }));
}

describe("PromoCarousel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders dots for up to 5 banners and prioritizes only the first image", () => {
    const onSelect = vi.fn();
    render(<PromoCarousel promos={makePromos(3)} onSelect={onSelect} />);

    expect(screen.getByRole("button", { name: "Promo 1", current: true })).toBeInTheDocument();

    const imgs = screen.getAllByRole("img");
    expect(imgs[0]).not.toHaveAttribute("loading", "lazy");
    expect(imgs[1]).toHaveAttribute("loading", "lazy");
    expect(imgs[2]).toHaveAttribute("loading", "lazy");
  });

  it("shows a compact numeric counter instead of dots when there are more than 5 banners", () => {
    render(<PromoCarousel promos={makePromos(6)} onSelect={vi.fn()} />);

    expect(screen.getByText("1 / 6")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5500);
    });
    expect(screen.getByText("2 / 6")).toBeInTheDocument();
  });

  it("pauses auto-slide while pointer is held down and resumes after release", () => {
    render(<PromoCarousel promos={makePromos(6)} onSelect={vi.fn()} />);
    const section = screen.getByLabelText("Promo pilihan");

    fireEvent.pointerDown(section);
    act(() => {
      vi.advanceTimersByTime(11000);
    });
    expect(screen.getByText("1 / 6")).toBeInTheDocument();

    fireEvent.pointerUp(section);
    act(() => {
      vi.advanceTimersByTime(5500);
    });
    expect(screen.getByText("2 / 6")).toBeInTheDocument();
  });

  it("keeps a single banner full-width without dots or counter", () => {
    render(<PromoCarousel promos={makePromos(1)} onSelect={vi.fn()} />);

    expect(screen.getByRole("img", { name: "Promo 1" })).toBeInTheDocument();
    expect(screen.queryByText("1 / 1")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { current: true })).not.toBeInTheDocument();
  });
});
