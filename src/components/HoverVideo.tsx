"use client";

import { useEffect, useRef } from "react";

// Muted looping video. On devices with a mouse it stays on its poster and plays while the
// pointer is over the enclosing link (or the video itself), pausing when it leaves; on
// touch screens (no hover) it simply plays on its own.
export function HoverVideo({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      video.play().catch(() => {});
      return;
    }
    const target: HTMLElement = video.closest("a") ?? video;
    const play = () => video.play().catch(() => {});
    const stop = () => video.pause();
    target.addEventListener("mouseenter", play);
    target.addEventListener("mouseleave", stop);
    return () => {
      target.removeEventListener("mouseenter", play);
      target.removeEventListener("mouseleave", stop);
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      loop
      muted
      playsInline
      preload="metadata"
      aria-label={label}
      className={className}
    />
  );
}
