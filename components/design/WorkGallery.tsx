"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DESIGN_CONTENT, type DesignWorkItem } from "@/content";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

type FilterCategory = "All" | "Video" | "Packaging" | "Brand";
const FILTERS: FilterCategory[] = ["All", "Video", "Packaging", "Brand"];

export function WorkGallery() {
  const [filter, setFilter] = useState<FilterCategory>("All");
  const [activeItem, setActiveItem] = useState<DesignWorkItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const { stopScroll, startScroll } = useSmoothScroll();

  const visibleWorkItems = useMemo(
    () => DESIGN_CONTENT.workItems.filter((item) => !item.isPlaceholder),
    []
  );

  const filteredItems = useMemo(() => {
    if (filter === "All") return visibleWorkItems;
    return visibleWorkItems.filter((item) => item.category === filter);
  }, [filter, visibleWorkItems]);

  // Horizontal scroll gallery on desktop, vertical grid on mobile & reduced motion
  useGSAP(
    () => {
      registerGsapPlugins();
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const scrollWidth = track.scrollWidth - track.clientWidth;
          if (scrollWidth <= 20) return;

          gsap.to(track, {
            x: -scrollWidth,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 90px",
              end: () => `+=${scrollWidth}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [filter] }
  );

  // Accessible Modal: stop Lenis, trap focus, handle Escape
  useEffect(() => {
    if (!activeItem) return;

    stopScroll();
    const prevFocused = document.activeElement as HTMLElement | null;
    if (prevFocused) lastTriggerRef.current = prevFocused;

    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveItem(null);
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      startScroll();
      lastTriggerRef.current?.focus();
    };
  }, [activeItem, startScroll, stopScroll]);

  if (visibleWorkItems.length === 0) {
    return null;
  }

  return (
    <>
      <section ref={sectionRef} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Selected Work
          </h2>

          <div
            role="group"
            aria-label="Filter work by category"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  filter === cat
                    ? "border-[#141414] bg-[#FFE14D] text-[#141414]"
                    : "border-black/15 bg-white text-[#141414] hover:bg-black/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop: horizontal row; Mobile / Reduced motion: vertical grid */}
        <div
          ref={trackRef}
          className="grid gap-5 md:flex md:flex-nowrap md:gap-6"
        >
          {filteredItems.map((item) => (
            <WorkCard
              key={item.id}
              item={item}
              onOpen={() => setActiveItem(item)}
            />
          ))}
        </div>
      </section>

      {/* Accessible Fullscreen Modal */}
      {activeItem && (
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4 sm:p-8 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-4xl rounded-3xl border border-white/20 bg-[#111114] p-6 sm:p-8 text-white shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#FFE14D]">
                  {activeItem.category} · {activeItem.client}
                </span>
                <h3
                  id="work-modal-title"
                  className="mt-1 font-display text-2xl font-bold sm:text-3xl"
                >
                  {activeItem.title}
                </h3>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setActiveItem(null)}
                className="cursor-pointer rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold hover:bg-white hover:text-black"
              >
                Close (Esc)
              </button>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black flex items-center justify-center">
              {activeItem.isPlaceholder ? (
                <div className="p-6 text-center space-y-2">
                  <p className="font-display text-lg font-bold">
                    {activeItem.mediaUrl}
                  </p>
                  <p className="text-xs opacity-60">
                    Placeholder preview — add file to /public/design/
                  </p>
                </div>
              ) : activeItem.category === "Video" ? (
                <video
                  src={activeItem.mediaUrl}
                  poster={activeItem.thumbnailUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeItem.mediaUrl}
                  alt={activeItem.title}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function WorkCard({
  item,
  onOpen,
}: {
  item: DesignWorkItem;
  onOpen: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  function handleHoverStart() {
    if (!item.isPlaceholder && item.category === "Video" && videoRef.current) {
      window.dispatchEvent(
        new CustomEvent("portfolio:play-video", { detail: videoRef.current })
      );
      videoRef.current.play().catch(() => {});
    }
  }

  function handleHoverEnd() {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={handleHoverStart}
      onMouseLeave={handleHoverEnd}
      className="group cursor-pointer text-left md:w-[380px] md:shrink-0 rounded-3xl border border-black/12 bg-white p-4 text-[#141414] shadow-xs transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-black flex items-center justify-center">
        {item.isPlaceholder ? (
          <div className="p-4 text-center space-y-1.5">
            <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#52E0FF]">
              {item.category}
            </span>
            <p className="text-xs opacity-70">{item.thumbnailUrl}</p>
          </div>
        ) : item.category === "Video" ? (
          <video
            ref={videoRef}
            src={item.mediaUrl}
            poster={item.thumbnailUrl}
            muted
            loop
            playsInline
            preload="none"
            className="h-full w-full object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 px-1">
        <div>
          <h3 className="font-display text-lg font-bold">{item.title}</h3>
          <p className="text-xs opacity-65">{item.client}</p>
        </div>
        <span
          aria-hidden="true"
          className="text-sm opacity-60 transition-transform group-hover:translate-x-1"
        >
          ↗
        </span>
      </div>
    </button>
  );
}
