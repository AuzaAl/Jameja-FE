"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import type { QrPromoBannerDto } from "@/features/customer/api";

const AUTO_SLIDE_MS = 5500;
const PROGRAMMATIC_SCROLL_MS = 450;

export interface PromoCarouselProps {
  promos: QrPromoBannerDto[];
  onSelect: (promo: QrPromoBannerDto) => void;
}

export function PromoCarousel({ promos, onSelect }: PromoCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<number | null>(null);
  const isProgrammaticRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const count = promos.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => setIsTabHidden(document.hidden);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (programmaticTimerRef.current !== null) window.clearTimeout(programmaticTimerRef.current);
    };
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      if (count === 0) return;
      const targetIndex = ((index % count) + count) % count;
      setActiveIndex(targetIndex);

      const track = trackRef.current;
      if (!track || count <= 1) return;
      const slides = track.children;
      const target = slides[targetIndex] as HTMLElement | undefined;
      if (!target) return;

      const first = slides[0] as HTMLElement | undefined;
      const targetLeft = Math.max(0, target.offsetLeft - (first?.offsetLeft ?? 0));

      isProgrammaticRef.current = true;
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticRef.current = false;
      }, PROGRAMMATIC_SCROLL_MS);

      track.scrollTo?.({
        left: targetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [count, prefersReducedMotion],
  );

  useEffect(() => {
    if (count <= 1 || isPaused || isTabHidden || prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      goToSlide(safeIndex + 1);
    }, AUTO_SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [count, safeIndex, isPaused, isTabHidden, prefersReducedMotion, goToSlide]);

  const handleScroll = () => {
    if (isProgrammaticRef.current || count <= 1) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;
      const slides = Array.from(track.children) as HTMLElement[];
      if (slides.length === 0) return;

      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll > 0 && track.scrollLeft >= maxScroll - 2) {
        setActiveIndex(slides.length - 1);
        return;
      }

      const baseOffset = slides[0]?.offsetLeft ?? 0;
      let nearest = 0;
      let minDist = Number.POSITIVE_INFINITY;
      slides.forEach((el, idx) => {
        const dist = Math.abs(el.offsetLeft - baseOffset - track.scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          nearest = idx;
        }
      });
      setActiveIndex(nearest);
    });
  };

  if (count === 0) return null;

  const isCarousel = count > 1;
  const showDots = isCarousel && count <= 5;
  const showCounter = count > 5;

  return (
    <section
      className="relative w-full"
      aria-label="Promo pilihan"
      onPointerDown={() => setIsPaused(true)}
      onPointerUp={() => setIsPaused(false)}
      onPointerCancel={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className={
          isCarousel
            ? "-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 [&::-webkit-scrollbar]:hidden"
            : "w-full"
        }
      >
        {promos.map((promo, idx) => {
          const isInteractive = Boolean(promo.target_menu_id || promo.voucher_code);
          const slideClass = `relative aspect-[12/5] shrink-0 overflow-hidden rounded-[18px] bg-[#F4F5F7] ${
            isCarousel ? "w-[calc(100%-20px)] snap-start" : "w-full"
          }`;
          const imageContent = (
            <Image
              src={promo.image_url as string}
              alt={promo.title}
              fill
              unoptimized
              priority={idx === 0}
              loading={idx === 0 ? "eager" : "lazy"}
              sizes="(max-width: 480px) 100vw, 480px"
              className="object-cover"
            />
          );

          return isInteractive ? (
            <button
              key={promo.id}
              type="button"
              onClick={() => onSelect(promo)}
              aria-label={promo.title}
              className={`${slideClass} cursor-pointer focus-visible:ring-2 focus-visible:ring-[#09090B]/30 focus-visible:outline-none active:opacity-95`}
            >
              {imageContent}
            </button>
          ) : (
            <div key={promo.id} className={slideClass}>
              {imageContent}
            </div>
          );
        })}
      </div>

      {showDots && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {promos.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => goToSlide(idx)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                idx === safeIndex ? "w-4 bg-[#18181B]" : "w-1.5 bg-zinc-300"
              }`}
              aria-label={`Promo ${idx + 1}`}
              aria-current={idx === safeIndex ? "true" : undefined}
            />
          ))}
        </div>
      )}

      {showCounter && (
        <div className="mt-2 flex items-center justify-center">
          <span
            className="text-[11.5px] font-medium text-[#71717A] tabular-nums"
            aria-live="polite"
          >
            {safeIndex + 1} / {count}
          </span>
        </div>
      )}
    </section>
  );
}
