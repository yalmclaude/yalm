"use client";

import { useRef, useState } from "react";

// "Comment ça marche" film: no autoplay, the visitor starts it (with sound) from the centred
// play button, which then gives way to the native controls.
export function HowItWorksVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <div className="relative mx-auto aspect-video w-full max-w-[1100px] overflow-hidden rounded-2xl bg-bordeaux">
      <video
        ref={ref}
        src="/videos/comment-ca-marche.mp4"
        poster="/videos/comment-ca-marche-poster.jpg"
        controls={started}
        playsInline
        preload="metadata"
        onPlay={() => setStarted(true)}
        className="h-full w-full object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={() => ref.current?.play()}
          aria-label="Lancer la vidéo"
          className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bordeaux text-cream shadow-[0_12px_30px_rgba(0,0,0,0.3)] ring-2 ring-cream/80 transition-transform hover:scale-105 sm:h-24 sm:w-24"
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="ml-1">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
          </svg>
        </button>
      )}
    </div>
  );
}
