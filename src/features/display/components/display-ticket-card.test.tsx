import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DisplayTicketCard } from "./display-ticket-card";

describe("DisplayTicketCard", () => {
  it("disables the action button and blocks clicks when actionDisabled is true", () => {
    const onAction = vi.fn();
    render(
      <DisplayTicketCard
        orderNumber="ORD-001"
        source="Meja IND-01 · Dine-in"
        status="ready"
        elapsedSeconds={90}
        items={[{ name: "Ayam Bakar Madu", qty: 1 }]}
        actionLabel="Menunggu Runner"
        actionDisabled
        onAction={onAction}
      />,
    );

    const button = screen.getByRole("button", { name: "Menunggu Runner" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("calls onAction when enabled", () => {
    const onAction = vi.fn();
    render(
      <DisplayTicketCard
        orderNumber="ORD-002"
        source="Meja IND-02 · Dine-in"
        status="ready"
        elapsedSeconds={45}
        items={[{ name: "Es Teh Manis", qty: 2 }]}
        actionLabel="Serahkan"
        onAction={onAction}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Serahkan" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
