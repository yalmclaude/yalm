"use client";

import { useState } from "react";

type Video = { src: string; poster: string };

// Main view + thumbnails. When the prestation has a video it comes first, shown in
// 9:16 (autoplay, loop, muted, inline); photos follow.
export function ProductGallery({ images, alt, video }: { images: { url: string }[]; alt: string; video?: Video | null }) {
  const items = [...(video ? [{ kind: "video" as const, ...video }] : []), ...images.map((i) => ({ kind: "image" as const, url: i.url }))];
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;
  const active = items[activeIndex];

  return (
    <div className="mb-5">
      {active.kind === "video" ? (
        <video
          key={active.src}
          src={active.src}
          poster={active.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={alt}
          className="aspect-[9/16] w-full max-w-[24rem] rounded-[1.5rem] bg-black object-cover shadow-[0_30px_60px_-30px_rgba(78,13,21,0.45)]"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={active.url}
          alt={alt}
          className="aspect-[4/5] w-full rounded-[1.5rem] object-cover shadow-[0_30px_60px_-30px_rgba(78,13,21,0.45)]"
        />
      )}
      {items.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {items.map((item, index) => (
            <button
              key={(item.kind === "video" ? item.src : item.url) + index}
              onClick={() => setActiveIndex(index)}
              aria-label={item.kind === "video" ? "Voir la vidéo" : `Voir la photo ${index + 1}`}
              className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                index === activeIndex ? "border-bordeaux" : "border-transparent"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.kind === "video" ? item.poster : item.url} alt="" className="h-full w-full object-cover" />
              {item.kind === "video" && (
                <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/30 text-sm text-cream">
                  ▶
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
