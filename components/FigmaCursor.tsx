"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeMedia(query: string, cb: () => void) {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function FigmaCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);

  const [visible, setVisible] = useState(false);
  const [hiddenOnInput, setHiddenOnInput] = useState(false);
  const [tag, setTag] = useState("You");
  const [color, setColor] = useState("#FFD43B");
  const [overNavLink, setOverNavLink] = useState(false);

  const isMouse = useSyncExternalStore(
    (cb) => subscribeMedia("(hover: hover) and (pointer: fine)", cb),
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false
  );

  const prefersReduced = useSyncExternalStore(
    (cb) => subscribeMedia("(prefers-reduced-motion: reduce)", cb),
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  );

  const enabled = isMouse && !prefersReduced;

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("figma-cursor-active");
      return;
    }

    document.documentElement.classList.add("figma-cursor-active");

    const cursorEl = cursorRef.current;
    const tagEl = tagRef.current;
    if (!cursorEl || !tagEl) return;

    let isPointerDown = false;
    let overOrb = false;

    const inspectTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setHiddenOnInput(false);
        setTag("You");
        setColor("#FFD43B");
        setOverNavLink(false);
        overOrb = false;
        return;
      }

      const isTextInput = Boolean(
        target.closest(
          'input:not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]'
        )
      );
      setHiddenOnInput(isTextInput);

      const tagged = target.closest<HTMLElement>("[data-cursor-tag]");
      const nextTag = tagged?.dataset.cursorTag || "You";
      const nextColor = tagged?.dataset.cursorColor || "#FFD43B";
      overOrb = nextTag === "Drag";

      setOverNavLink(Boolean(target.closest("nav a, nav button")));
      setTag(isPointerDown && overOrb ? "Dragging" : nextTag);
      setColor(nextColor);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setVisible(true);

      // Single transform moves both pointer and tag together with zero lag
      cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      const tagged =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("[data-cursor-tag]")
          : null;
      const isOpenTag = tagged?.dataset.cursorTag === "Open";

      const tagW = tagEl.offsetWidth || 72;
      const tagH = tagEl.offsetHeight || 30;

      if (isOpenTag) {
        // Above and right of pointer; flip near screen edges
        let ox = 26;
        let oy = -(tagH + 6);
        if (e.clientX + ox + tagW > window.innerWidth - 8) {
          ox = -(tagW + 8);
        }
        if (e.clientY + oy < 8) {
          oy = 28;
        }
        tagEl.style.left = `${ox}px`;
        tagEl.style.top = `${oy}px`;
      } else {
        let ox = 22;
        let oy = 24;
        if (e.clientX + ox + tagW > window.innerWidth - 8) {
          ox = -(tagW + 8);
        }
        if (e.clientY + oy + tagH > window.innerHeight - 8) {
          oy = -(tagH + 6);
        }
        tagEl.style.left = `${ox}px`;
        tagEl.style.top = `${oy}px`;
      }

      inspectTarget(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      isPointerDown = true;
      inspectTarget(e.target);
    };

    const onPointerUp = (e: PointerEvent) => {
      isPointerDown = false;
      inspectTarget(e.target);
    };

    const onMouseLeave = () => {
      setVisible(false);
      isPointerDown = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      document.documentElement.classList.remove("figma-cursor-active");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isDarkFill = color === "#3D5AFE";
  const show = visible && !hiddenOnInput;
  const isGrabbing = tag === "Dragging";
  const isHand = tag === "Open" || tag === "Drag" || overNavLink;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[9999] transition-opacity duration-100 ${
        show ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* 30px Pointer (hotspot at 0,0) */}
      {isGrabbing ? (
        <svg
          width="30"
          height="30"
          viewBox="0 0 30 30"
          fill="none"
          className="-translate-x-[12px] -translate-y-[8px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
        >
          <path
            d="M8 13V9.5C8 8.4 8.9 7.5 10 7.5C11.1 7.5 12 8.4 12 9.5V12M12 11V8C12 6.9 12.9 6 14 6C15.1 6 16 6.9 16 8V11.5M16 11V8.5C16 7.4 16.9 6.5 18 6.5C19.1 6.5 20 7.4 20 8.5V12M20 12V10.5C20 9.4 20.9 8.5 22 8.5C23.1 8.5 24 9.4 24 10.5V17.5C24 22.2 20.4 26 15.5 26H13.5C9.9 26 7 23.1 7 19.5V14.5C7 13.4 7.9 12.5 9 12.5"
            fill={color}
            stroke="#141414"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : isHand ? (
        <svg
          width="30"
          height="30"
          viewBox="0 0 30 30"
          fill="none"
          className="-translate-x-[10px] -translate-y-[2px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
        >
          <path
            d="M10 14V4.5C10 3.1 11.1 2 12.5 2C13.9 2 15 3.1 15 4.5V12.5M15 12.5V11C15 9.6 16.1 8.5 17.5 8.5C18.9 8.5 20 9.6 20 11V13M20 13V12C20 10.6 21.1 9.5 22.5 9.5C23.9 9.5 25 10.6 25 12V18.5C25 23.2 21.2 27 16.5 27H14C10.1 27 7 23.9 7 20V15.5C7 14.1 8.1 13 9.5 13C10.2 13 10.8 13.3 11.2 13.8"
            fill={color}
            stroke="#141414"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg
          width="30"
          height="30"
          viewBox="0 0 30 30"
          fill="none"
          className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
        >
          <path
            d="M2 2L24 13.5L15 16.2L11 26L2 2Z"
            fill={color}
            stroke="#141414"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Collaborator Tag (14px text, fixed offset, zero lag) */}
      <div
        ref={tagRef}
        className="absolute left-[22px] top-[24px] whitespace-nowrap rounded-full border-2 border-[#141414] px-3 py-0.5 text-[14px] font-bold leading-tight shadow-sm transition-[background-color] duration-150"
        style={{
          backgroundColor: color,
          color: isDarkFill ? "#FFFFFF" : "#141414",
        }}
      >
        {tag}
      </div>
    </div>
  );
}
