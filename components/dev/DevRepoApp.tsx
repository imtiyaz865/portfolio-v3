"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PROFILE } from "@/content";
import { REPO_FILES } from "@/content/dev";
import { getAboutHref, getWorldHref } from "@/lib/config";
import { TopTabBar } from "./shell/TopTabBar";
import { FileExplorer } from "./shell/FileExplorer";
import { StatusBar } from "./shell/StatusBar";
import { CommandPalette } from "./shell/CommandPalette";
import { HeroSection } from "./sections/HeroSection";
import { DesktopHeroWorkbench } from "./sections/DesktopHeroWorkbench";
import { StackSection } from "./sections/StackSection";
import { JourneySection } from "./sections/JourneySection";
import { CertsSection } from "./sections/CertsSection";
import { ContactSection } from "./sections/ContactSection";
import { RoamingBuddy, type RoamingBuddyHandle } from "./RoamingBuddy";

export function DevRepoApp() {
  const buddyRef = useRef<RoamingBuddyHandle>(null);

  const [buddyHidden, setBuddyHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");
  const [lineNumber, setLineNumber] = useState(1);
  const [columnNumber, setColumnNumber] = useState(1);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileExplorerOpen, setMobileExplorerOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const hostname = useSyncExternalStore(
    () => () => {},
    () => window.location.hostname,
    () => ""
  );

  const homeHref = getWorldHref("home", hostname);
  const aboutHref = getAboutHref(hostname);

  const activeFile =
    REPO_FILES.find((f) => f.id === activeId) ?? REPO_FILES[0];

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      buddyRef.current?.react("copy");
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  }, []);

  const handleJump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  // Global Ctrl/Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setMobileExplorerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Scroll-spy & live Ln/Col following scroll
  useEffect(() => {
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      setLineNumber(Math.max(1, Math.round(progress * 320) + 1));
      setColumnNumber(((Math.round(scrollY / 24) % 48) || 0) + 1);

      const threshold = scrollY + window.innerHeight * 0.35;
      let current = REPO_FILES[0].id;
      for (const file of REPO_FILES) {
        const el = document.getElementById(file.id);
        if (el && el.offsetTop <= threshold) {
          current = file.id;
        }
      }
      if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        current = REPO_FILES[REPO_FILES.length - 1].id;
      }
      setActiveId(current);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  // Force dark color-scheme on <html> while on /dev without overwriting saved theme
  useEffect(() => {
    document.documentElement.style.colorScheme = "dark";
    return () => {
      document.documentElement.style.colorScheme = "";
    };
  }, []);

  return (
    <div
      data-repo-theme="dark"
      className="dev-repo-scope min-h-screen overflow-x-clip pb-8"
    >
      <TopTabBar
        activeFile={activeFile}
        buddyHidden={buddyHidden}
        onToggleBuddy={() => setBuddyHidden((prev) => !prev)}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenMobileExplorer={() => setMobileExplorerOpen(true)}
        homeHref={homeHref}
        aboutHref={aboutHref}
      />

      <div className="flex min-h-[calc(100vh-5rem)] w-full">
        <FileExplorer
          files={REPO_FILES}
          activeId={activeId}
          onSelect={handleJump}
          mobileOpen={mobileExplorerOpen}
          onCloseMobile={() => setMobileExplorerOpen(false)}
          homeHref={homeHref}
          aboutHref={aboutHref}
        />

        <main className="min-w-0 flex-1">
          {/* Desktop 1024px+ full-bleed IDE workbench */}
          <DesktopHeroWorkbench
            onCopyEmail={handleCopyEmail}
            emailCopied={emailCopied}
            onBuddyReact={(kind) => buddyRef.current?.react(kind)}
          />

          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
            {/* Mobile & tablet hero — unchanged */}
            <div className="lg:hidden">
              <HeroSection
                onCopyEmail={handleCopyEmail}
                emailCopied={emailCopied}
                onBuddyReact={(kind) => buddyRef.current?.react(kind)}
              />
            </div>
            <StackSection />
            <JourneySection />
            <CertsSection />
            <ContactSection
              homeHref={homeHref}
              onCopyEmail={handleCopyEmail}
              emailCopied={emailCopied}
            />
          </div>
        </main>
      </div>

      <StatusBar
        activeFile={activeFile}
        lineNumber={lineNumber}
        columnNumber={columnNumber}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        files={REPO_FILES}
        onJump={handleJump}
        onCopyEmail={handleCopyEmail}
      />

      <RoamingBuddy
        ref={buddyRef}
        activeSection={activeId}
        hidden={buddyHidden}
      />
    </div>
  );
}
