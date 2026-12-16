"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

export type PaymentBrandKey =
  | "qris"
  | "gopay"
  | "ovo"
  | "dana"
  | "shopeepay"
  | "visa"
  | "mastercard"
  | "gpn"
  | "bca"
  | "mandiri"
  | "bri"
  | "bni"
  | "bsi";

export type PaymentMethodBrandKind =
  "qris" | "visa" | "mastercard" | "debit" | "credit" | "card" | "ewallet" | "cash" | "bank";

export interface PaymentBrandMeta {
  name: string;
  src: string;
  aspect: "wide" | "balanced" | "portrait";
}

export const PAYMENT_BRAND_LOGOS: Record<PaymentBrandKey, PaymentBrandMeta> = {
  qris: { name: "QRIS", src: "/images/brands/qris.png", aspect: "wide" },
  gopay: { name: "GoPay", src: "/images/brands/gopay.png", aspect: "wide" },
  ovo: { name: "OVO", src: "/images/brands/ovo.png", aspect: "wide" },
  dana: { name: "DANA", src: "/images/brands/dana.png", aspect: "wide" },
  shopeepay: { name: "ShopeePay", src: "/images/brands/shopeepay.png", aspect: "wide" },
  visa: { name: "Visa", src: "/images/brands/visa.png", aspect: "wide" },
  mastercard: { name: "Mastercard", src: "/images/brands/mastercard.png", aspect: "balanced" },
  gpn: { name: "GPN", src: "/images/brands/gpn.png", aspect: "portrait" },
  bca: { name: "BCA", src: "/images/brands/bca.png", aspect: "wide" },
  mandiri: { name: "Mandiri", src: "/images/brands/mandiri.png", aspect: "wide" },
  bri: { name: "BRI", src: "/images/brands/bri.png", aspect: "wide" },
  bni: { name: "BNI", src: "/images/brands/bni.png", aspect: "wide" },
  bsi: { name: "BSI", src: "/images/brands/bsi.png", aspect: "wide" },
};

export const EWALLET_BRANDS: PaymentBrandKey[] = ["gopay", "ovo", "dana", "shopeepay"];
export const DEBIT_EDC_BRANDS: PaymentBrandKey[] = ["bca", "mandiri", "bri", "bni", "bsi", "gpn"];
export const CREDIT_CARD_BRANDS: PaymentBrandKey[] = ["visa", "mastercard"];
export const ALL_CARD_EDC_BRANDS: PaymentBrandKey[] = [
  "bca",
  "mandiri",
  "bri",
  "bni",
  "bsi",
  "visa",
  "mastercard",
  "gpn",
];
export const QRIS_SUPPORT_BRANDS: PaymentBrandKey[] = [
  "gopay",
  "ovo",
  "dana",
  "shopeepay",
  "bca",
  "mandiri",
];
export const BANK_BRANDS: PaymentBrandKey[] = ["bca", "mandiri", "bri", "bni", "bsi"];

const EXPLICIT_BRAND_KINDS = new Set<PaymentMethodBrandKind>([
  "qris",
  "visa",
  "mastercard",
  "debit",
  "credit",
  "card",
  "ewallet",
  "cash",
  "bank",
]);

export function resolveBankBrandKey(bankName?: string | null): PaymentBrandKey | null {
  if (!bankName) return null;
  const normalized = bankName.toLowerCase();
  if (normalized.includes("bca")) return "bca";
  if (normalized.includes("mandiri")) return "mandiri";
  if (normalized.includes("bsi") || normalized.includes("syariah indonesia")) return "bsi";
  if (/\bbri\b/.test(normalized) || normalized.includes("rakyat indonesia")) return "bri";
  if (/\bbni\b/.test(normalized) || normalized.includes("negara indonesia")) return "bni";
  return null;
}

export function resolveMethodBrandKind(
  input:
    | string
    | {
        icon?: string | null;
        id?: string | null;
        name?: string | null;
        method?: string | null;
      },
): PaymentMethodBrandKind {
  if (typeof input === "string") {
    return resolveMethodBrandKind({ name: input });
  }

  const iconLower = (input.icon ?? "").trim().toLowerCase();
  if (EXPLICIT_BRAND_KINDS.has(iconLower as PaymentMethodBrandKind)) {
    return iconLower as PaymentMethodBrandKind;
  }

  const text = [input.id, input.name, input.method].filter(Boolean).join(" ").toLowerCase();

  if (text.includes("qris")) return "qris";
  const hasVisa = text.includes("visa");
  const hasMastercard = text.includes("mastercard") || text.includes("master card");
  if (hasVisa && !hasMastercard) return "visa";
  if (hasMastercard && !hasVisa) return "mastercard";
  if (
    text.includes("e-wallet") ||
    text.includes("ewallet") ||
    text.includes("dompet") ||
    text.includes("gopay") ||
    text.includes("ovo") ||
    text.includes("dana") ||
    text.includes("shopeepay")
  ) {
    return "ewallet";
  }
  if (text.includes("kredit") || text.includes("credit")) return "credit";
  if (text.includes("debit") || text.includes("gpn")) return "debit";
  if (text.includes("edc") || text.includes("kartu") || text.includes("card")) return "card";
  if (text.includes("tunai") || text.includes("cash")) return "cash";
  if (text.includes("transfer") || text.includes("bank") || resolveBankBrandKey(text) !== null) {
    return "bank";
  }

  if (iconLower === "dollar-sign") return "cash";
  if (iconLower === "credit-card") return "card";
  if (iconLower === "wallet") return "ewallet";

  return "cash";
}

export function getSupportingBrandsForKind(kind: PaymentMethodBrandKind): PaymentBrandKey[] {
  switch (kind) {
    case "qris":
      return QRIS_SUPPORT_BRANDS;
    case "debit":
      return DEBIT_EDC_BRANDS;
    case "credit":
      return CREDIT_CARD_BRANDS;
    case "card":
      return ALL_CARD_EDC_BRANDS;
    case "ewallet":
      return EWALLET_BRANDS;
    default:
      return [];
  }
}

export type PaymentBrandLogoSize = "xs" | "sm" | "md" | "lg";

const LOGO_SIZE_STYLES: Record<PaymentBrandLogoSize, { box: string; sizes: string }> = {
  xs: { box: "h-3.5 w-8", sizes: "32px" },
  sm: { box: "h-4.5 w-11", sizes: "44px" },
  md: { box: "h-6 w-14", sizes: "56px" },
  lg: { box: "h-8 w-20", sizes: "80px" },
};

export interface PaymentBrandLogoProps {
  brand: PaymentBrandKey;
  size?: PaymentBrandLogoSize;
  className?: string;
}

export function PaymentBrandLogo({ brand, size = "sm", className }: PaymentBrandLogoProps) {
  const meta = PAYMENT_BRAND_LOGOS[brand];
  const preset = LOGO_SIZE_STYLES[size];

  return (
    <span className={cn("relative inline-block shrink-0", preset.box, className)}>
      <Image src={meta.src} alt={meta.name} fill sizes={preset.sizes} className="object-contain" />
    </span>
  );
}

export type PaymentMethodBrandBadgeSize = "xs" | "sm" | "md" | "lg";

const BADGE_SIZE_STYLES: Record<
  PaymentMethodBrandBadgeSize,
  { container: string; imgSizes: string; rpText: string; bankFallbackText: string }
> = {
  xs: {
    container: "h-5 w-7 rounded-[5px] px-1 py-0.5",
    imgSizes: "28px",
    rpText: "text-[9px]",
    bankFallbackText: "text-[7px]",
  },
  sm: {
    container: "h-7 w-10 rounded-md px-1.5 py-1",
    imgSizes: "40px",
    rpText: "text-[11px]",
    bankFallbackText: "text-[8.5px]",
  },
  md: {
    container: "h-9 w-12 rounded-lg px-1.5 py-1",
    imgSizes: "48px",
    rpText: "text-[13px]",
    bankFallbackText: "text-[9.5px]",
  },
  lg: {
    container: "h-11 w-14 rounded-xl px-2 py-1.5",
    imgSizes: "56px",
    rpText: "text-[15px]",
    bankFallbackText: "text-[10px]",
  },
};

function getBankFallbackCode(bankName?: string | null): string {
  if (!bankName) return "BANK";
  const cleaned = bankName.replace(/^bank\s+/i, "").trim();
  const firstWord = cleaned.split(/\s+/)[0] ?? "BANK";
  return firstWord.slice(0, 4).toUpperCase();
}

export interface PaymentMethodBrandBadgeProps {
  kind: PaymentMethodBrandKind;
  bankName?: string | null;
  size?: PaymentMethodBrandBadgeSize;
  cashStyle?: "rp" | "mascot";
  className?: string;
}

export function PaymentMethodBrandBadge({
  kind,
  bankName,
  size = "md",
  cashStyle = "rp",
  className,
}: PaymentMethodBrandBadgeProps) {
  const preset = BADGE_SIZE_STYLES[size];

  if (kind === "cash") {
    if (cashStyle === "mascot") {
      return (
        <span
          className={cn(
            "border-specular-neutral relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-2xs",
            preset.container,
            "p-0.5",
            className,
          )}
          aria-label="Tunai"
        >
          <span className="relative h-full w-full">
            <Image
              src="/images/cat-chef-cash.png"
              alt="Bayar Tunai"
              fill
              sizes={preset.imgSizes}
              className="object-contain"
            />
          </span>
        </span>
      );
    }

    return (
      <span
        className={cn(
          "border-specular-neutral relative inline-flex shrink-0 items-center justify-center bg-white font-mono font-bold tracking-tight text-[#18181B] shadow-2xs",
          preset.container,
          preset.rpText,
          className,
        )}
        aria-label="Tunai Rupiah"
      >
        Rp
      </span>
    );
  }

  if (kind === "ewallet") {
    return (
      <span
        className={cn(
          "border-specular-neutral inline-grid shrink-0 grid-cols-2 grid-rows-2 gap-0.5 bg-white shadow-2xs",
          preset.container,
          size === "xs" ? "p-0.5" : "p-1",
          className,
        )}
        aria-label="E-Wallet (GoPay, OVO, DANA, ShopeePay)"
      >
        {EWALLET_BRANDS.map((brand) => (
          <span key={brand} className="relative h-full w-full">
            <Image
              src={PAYMENT_BRAND_LOGOS[brand].src}
              alt={PAYMENT_BRAND_LOGOS[brand].name}
              fill
              sizes="24px"
              className="object-contain"
            />
          </span>
        ))}
      </span>
    );
  }

  if (kind === "credit" || kind === "card") {
    return (
      <span
        className={cn(
          "border-specular-neutral inline-flex shrink-0 flex-col items-center justify-center gap-0.5 bg-white shadow-2xs",
          preset.container,
          size === "xs" ? "px-0.5 py-0.5" : "px-1 py-0.5",
          className,
        )}
        aria-label="Kartu Visa & Mastercard"
      >
        <span className="relative h-1/2 w-full">
          <Image
            src={PAYMENT_BRAND_LOGOS.visa.src}
            alt="Visa"
            fill
            sizes={preset.imgSizes}
            className="object-contain"
          />
        </span>
        <span className="relative h-1/2 w-full">
          <Image
            src={PAYMENT_BRAND_LOGOS.mastercard.src}
            alt="Mastercard"
            fill
            sizes={preset.imgSizes}
            className="object-contain"
          />
        </span>
      </span>
    );
  }

  let brandKey: PaymentBrandKey | null = null;
  if (kind === "qris") brandKey = "qris";
  else if (kind === "visa") brandKey = "visa";
  else if (kind === "mastercard") brandKey = "mastercard";
  else if (kind === "debit") brandKey = resolveBankBrandKey(bankName) ?? "gpn";
  else if (kind === "bank") brandKey = resolveBankBrandKey(bankName);

  if (!brandKey) {
    return (
      <span
        className={cn(
          "border-specular-neutral inline-flex shrink-0 items-center justify-center bg-white font-semibold tracking-tight text-[#18181B] shadow-2xs",
          preset.container,
          preset.bankFallbackText,
          className,
        )}
        aria-label={bankName ?? "Transfer Bank"}
      >
        {getBankFallbackCode(bankName)}
      </span>
    );
  }

  const meta = PAYMENT_BRAND_LOGOS[brandKey];
  return (
    <span
      className={cn(
        "border-specular-neutral inline-flex shrink-0 items-center justify-center bg-white shadow-2xs",
        preset.container,
        className,
      )}
      aria-label={meta.name}
    >
      <span className="relative h-full w-full">
        <Image
          src={meta.src}
          alt={meta.name}
          fill
          sizes={preset.imgSizes}
          className="object-contain"
        />
      </span>
    </span>
  );
}

export interface PaymentBrandStripProps {
  brands: PaymentBrandKey[];
  size?: "xs" | "sm";
  className?: string;
}

export function PaymentBrandStrip({ brands, size = "xs", className }: PaymentBrandStripProps) {
  if (brands.length === 0) return null;

  const pillClass =
    size === "sm"
      ? "h-6 w-11 rounded-[6px] px-1.5 py-1"
      : "h-[22px] w-[42px] rounded-[5px] px-1 py-0.5";
  const imgSizes = size === "sm" ? "44px" : "42px";

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {brands.map((brand) => {
        const meta = PAYMENT_BRAND_LOGOS[brand];
        return (
          <span
            key={brand}
            title={meta.name}
            className={cn(
              "border-specular-neutral inline-flex shrink-0 items-center justify-center bg-white",
              pillClass,
            )}
          >
            <span className="relative h-full w-full">
              <Image
                src={meta.src}
                alt={meta.name}
                fill
                sizes={imgSizes}
                className="object-contain"
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
