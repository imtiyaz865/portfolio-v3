"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Mascot, type MascotHandle } from "@/components/mascot/Mascot";

export interface RoamingBuddyHandle {
  react: (kind: "run" | "success" | "copy" | "type") => void;
}

interface RoamingBuddyProps {
  activeSection: string;
  hidden: boolean;
}

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Single transform-only roaming Mascot anchored in safe viewport gutters/ledges.
 * Mounts exactly one <Mascot> instance across all breakpoints.
 */
export const RoamingBuddy = forwardRef<RoamingBuddyHandle, RoamingBuddyProps>(
  function RoamingBuddy({ activeSection, hidden }, ref) {
    const mascotRef = useRef<MascotHandle>(null);
    const wrapRef = useRef<HTMLDivElement>(null);
    const [tabHidden, setTabHidden] = useState(false);

    const isDesktop = useSyncExternalStore(
      subscribeDesktop,
      () => window.matchMedia("(min-width: 768px)").matches,
      () => true
    );

    useImperativeHandle(ref, () => ({
      react(kind) {
        if (hidden || tabHidden) return;
        if (kind === "type") {
          mascotRef.current?.triggerState("look");
          return;
        }
        mascotRef.current?.triggerState("hop");
        if (kind === "run") mascotRef.current?.say("Running...");
        else if (kind === "success") mascotRef.current?.say("Shipped! ✓");
        else if (kind === "copy") mascotRef.current?.say("Copied!");
      },
    }));

    // Pause roaming when tab is hidden
    useEffect(() => {
      const onVis = () => setTabHidden(document.hidden);
      document.addEventListener("visibilitychange", onVis);
      return () => document.removeEventListener("visibilitychange", onVis);
    }, []);

    // Roam smoothly along safe right-side ledge based on active section (transform only)
    useEffect(() => {
      if (hidden || tabHidden || !wrapRef.current) return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        wrapRef.current.style.transform = "translate3d(0px, 0px, 0)";
        return;
      }

      const sectionOffsets: Record<string, { x: number; y: number }> = {
        hero: { x: -12, y: -14 },
        stack: { x: -6, y: -42 },
        journey: { x: -18, y: -24 },
        certs: { x: -8, y: -16 },
        contact: { x: -20, y: -32 },
      };

      const target = sectionOffsets[activeSection] ?? { x: 0, y: 0 };
      wrapRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
    }, [activeSection, hidden, tabHidden]);

    if (hidden) return null;

    return (
      <div
        aria-label="Orb build buddy"
        className="pointer-events-none fixed bottom-10 right-3 z-30 md:bottom-12 md:right-6"
      >
        <div
          ref={wrapRef}
          className="pointer-events-auto transition-transform duration-700 ease-out motion-reduce:transition-none"
        >
          <Mascot
            ref={mascotRef}
            costume="dev"
            size={isDesktop ? 112 : 64}
          />
        </div>
      </div>
    );
  }
);
