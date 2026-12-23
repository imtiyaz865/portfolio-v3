"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ON_REPEAT_TRACKS } from "@/content";
import { gsap } from "@/lib/gsap";
import { useMagnetic } from "@/lib/useMagnetic";

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export function OnRepeatPlayer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [mobilePlaylistOpen, setMobilePlaylistOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const artworkRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const playBtnRef = useMagnetic<HTMLButtonElement>(0.25);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const activeTrack = ON_REPEAT_TRACKS[activeIndex];

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    if (artworkRef.current) {
      gsap.fromTo(
        artworkRef.current,
        { scale: 0.95, opacity: 0.6 },
        { scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" }
      );
    }
    if (infoRef.current) {
      gsap.fromTo(
        infoRef.current,
        { y: 8, opacity: 0.5 },
        { y: 0, opacity: 1, duration: 0.32, ease: "power3.out" }
      );
    }
  }, [activeIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      abortRef.current?.abort();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const loadAndPlayTrack = useCallback(
    async (index: number, shouldPlay: boolean) => {
      const track = ON_REPEAT_TRACKS[index];
      const audio = audioRef.current;
      if (!track || !audio) return;

      abortRef.current?.abort();
      setErrorMsg(null);

      let blobUrl = blobCacheRef.current.get(track.id);

      if (!blobUrl) {
        const controller = new AbortController();
        abortRef.current = controller;
        setIsLoading(true);

        try {
          const res = await fetch(`/api/audio/${track.id}`, {
            signal: controller.signal,
          });
          if (!res.ok) throw new Error("Could not load audio");
          const blob = await res.blob();
          blobUrl = URL.createObjectURL(blob);
          blobCacheRef.current.set(track.id, blobUrl);
        } catch (err) {
          if ((err as Error).name === "AbortError") return;
          setIsLoading(false);
          setIsPlaying(false);
          setErrorMsg("Unable to load audio right now.");
          return;
        } finally {
          setIsLoading(false);
        }
      }

      if (audio.src !== blobUrl) {
        audio.src = blobUrl;
        audio.load();
      }

      if (shouldPlay) {
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    []
  );

  function selectTrack(index: number, shouldPlay = true) {
    if (index === activeIndex) {
      handleTogglePlay();
      return;
    }
    const audio = audioRef.current;
    if (audio) audio.pause();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setActiveIndex(index);
    void loadAndPlayTrack(index, shouldPlay);
  }

  function handleTogglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src) {
      void loadAndPlayTrack(activeIndex, true);
      return;
    }

    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function handlePrev() {
    const prevIdx =
      activeIndex === 0 ? ON_REPEAT_TRACKS.length - 1 : activeIndex - 1;
    selectTrack(prevIdx, true);
  }

  function handleNext() {
    const nextIdx = (activeIndex + 1) % ON_REPEAT_TRACKS.length;
    selectTrack(nextIdx, true);
  }

  function handleSeek(nextSec: number) {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    audio.currentTime = nextSec;
    setCurrentTime(nextSec);
  }

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="on-repeat"
      aria-labelledby="on-repeat-heading"
      className="space-y-5"
    >
      <audio
        ref={audioRef}
        preload="none"
        controlsList="nodownload"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          const nextIdx = (activeIndex + 1) % ON_REPEAT_TRACKS.length;
          selectTrack(nextIdx, true);
        }}
      />

      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="overflow-hidden">
          <h2
            id="on-repeat-heading"
            data-mask-heading
            className="type-section flex items-center gap-3"
          >
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#FFD43B] border border-[var(--ink-stroke)]"
            />
            Currently on repeat
          </h2>
        </div>

        <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
          0{activeIndex + 1} / 0{ON_REPEAT_TRACKS.length}
        </span>
      </div>

      {/* Imtiyaz's Music Corner */}
      <div
        className="rounded-3xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 sm:p-8 lg:p-10 text-[var(--text)]"
        style={{
          backgroundImage:
            "radial-gradient(var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.9fr] lg:items-center lg:gap-10">
          {/* LEFT / MAIN STAGE */}
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-row items-center gap-4 sm:gap-8">
              {/* Artwork: 72px on mobile, 224px + peeking vinyl on sm+ */}
              <div className="relative flex items-center justify-center sm:mr-6 shrink-0">
                <div
                  aria-hidden="true"
                  className={`hidden sm:flex absolute -right-9 h-44 w-44 items-center justify-center rounded-full border-2 border-[#141414] bg-[#18181D] shadow-md ${
                    isPlaying
                      ? "animate-[spin_6s_linear_infinite] motion-reduce:animate-none"
                      : ""
                  }`}
                >
                  <div className="h-32 w-32 rounded-full border border-white/15 flex items-center justify-center">
                    <div
                      className="h-12 w-12 rounded-full border-2 border-[#141414] flex items-center justify-center"
                      style={{ backgroundColor: activeTrack.accent }}
                    >
                      <div className="h-3 w-3 rounded-full bg-[#141414]" />
                    </div>
                  </div>
                </div>

                <div
                  ref={artworkRef}
                  className="relative z-10 h-[72px] w-[72px] sm:h-56 sm:w-56 overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[var(--ink-stroke)] bg-[var(--bg)] transition-transform duration-300 hover:scale-[1.02]"
                  style={{
                    boxShadow: `4px 4px 0px ${activeTrack.accent}`,
                  }}
                >
                  <Image
                    src={activeTrack.artworkSrc}
                    alt={`${activeTrack.title} album artwork`}
                    fill
                    sizes="(max-width: 640px) 72px, 224px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Title & Artist + Desktop Transport Controls */}
              <div ref={infoRef} className="flex-1 min-w-0 space-y-2 sm:space-y-4">
                <div className="space-y-0.5 sm:space-y-1.5">
                  <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPlaying ? "animate-pulse" : ""
                      }`}
                      style={{ backgroundColor: activeTrack.accent }}
                    />
                    <span>
                      {isLoading
                        ? "Loading audio..."
                        : isPlaying
                          ? "Now playing"
                          : "Ready to play"}
                    </span>
                  </div>

                  <h3 className="truncate font-display text-lg sm:text-4xl font-bold tracking-tight text-[var(--text)]">
                    {activeTrack.title}
                  </h3>
                  <p className="truncate text-xs sm:text-base font-medium text-[var(--text-muted)]">
                    {activeTrack.artist}
                  </p>
                  {errorMsg && (
                    <p className="text-xs font-medium text-[#FF7A3D]">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Controls (shown inline on mobile row via flex below, or here on sm+) */}
                <div className="hidden sm:flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous track"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition-transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                    </svg>
                  </button>

                  <button
                    ref={playBtnRef}
                    type="button"
                    onClick={handleTogglePlay}
                    disabled={isLoading}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    aria-pressed={isPlaying}
                    className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#141414] bg-[#FFD43B] text-[#141414] shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
                  >
                    {isPlaying ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next track"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition-transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M16 6h2v12h-2zm-2 6L5.5 6v12z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Progress Bar (ordered right under cover+title on mobile) */}
            <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 sm:p-4">
              <div className="flex items-center gap-3 text-xs font-mono text-[var(--text-muted)]">
                <span className="w-10 text-right">
                  {formatSeconds(currentTime)}
                </span>
                <div className="relative flex-1 flex items-center">
                  <div className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-[var(--border)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-150"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: activeTrack.accent,
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.5}
                    value={duration > 0 ? Math.min(currentTime, duration) : 0}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    aria-label="Playback progress"
                    className="relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent accent-[#141414] dark:accent-[#FFD43B]"
                  />
                </div>
                <span className="w-10">
                  {duration > 0 ? formatSeconds(duration) : "--:--"}
                </span>
              </div>

              {/* Volume: desktop / fine pointers only */}
              <div className="hidden [@media(hover:hover)_and_(pointer:fine)]:flex items-center justify-between gap-4 pt-1 text-xs text-[var(--text-muted)]">
                <span className="truncate font-medium">
                  {activeTrack.title} · {activeTrack.artist}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] hover:bg-[var(--bg-secondary)]"
                  >
                    {isMuted || volume === 0 ? "Muted" : "Vol"}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setVolume(next);
                      if (next > 0 && isMuted) setIsMuted(false);
                    }}
                    aria-label="Volume"
                    className="h-2 w-24 cursor-pointer accent-[#FFD43B]"
                  />
                </div>
              </div>
            </div>

            {/* Mobile single-row controls (44px+ touch targets) */}
            <div className="flex sm:hidden items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous track"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] active:scale-95"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={isLoading}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  aria-pressed={isPlaying}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#141414] bg-[#FFD43B] text-[#141414] active:scale-95 disabled:opacity-60"
                >
                  {isPlaying ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next track"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] active:scale-95"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M16 6h2v12h-2zm-2 6L5.5 6v12z" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                aria-expanded={mobilePlaylistOpen}
                onClick={() => setMobilePlaylistOpen((o) => !o)}
                className="min-h-[44px] cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--text)] active:scale-95"
              >
                {mobilePlaylistOpen ? "Hide list" : "Up next"}
              </button>
            </div>
          </div>

          {/* RIGHT AREA: Playlist (collapsed behind "Up next" on mobile, always open on sm+) */}
          <div
            className={`${
              mobilePlaylistOpen ? "block" : "hidden sm:block"
            } space-y-2.5`}
            role="listbox"
            aria-label="Playlist"
          >
            <p className="hidden sm:block px-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Up next
            </p>
            {ON_REPEAT_TRACKS.map((track, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectTrack(idx, true)}
                  className={`group flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-2.5 sm:p-3 text-left transition-all duration-200 ${
                    isSelected
                      ? "bg-[var(--bg)] shadow-sm"
                      : "border-[var(--border)] bg-[var(--bg)]/70 hover:bg-[var(--bg)]"
                  }`}
                  style={{
                    borderColor: isSelected ? track.accent : undefined,
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[var(--border)]">
                      <Image
                        src={track.artworkSrc}
                        alt={track.title}
                        fill
                        sizes="44px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm sm:text-base font-semibold text-[var(--text)]">
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  <span
                    className="shrink-0 rounded-full px-3 py-1 text-[11px] font-bold"
                    style={{
                      backgroundColor: isSelected
                        ? track.accent
                        : "var(--bg-secondary)",
                      color: isSelected
                        ? track.id === "perfect"
                          ? "#FFFFFF"
                          : "#141414"
                        : "var(--text-muted)",
                    }}
                  >
                    {isSelected && isPlaying
                      ? "Playing"
                      : isSelected
                        ? "Active"
                        : "Play"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
