// Two photos side by side in one frame, split by a thin ivory gap. Falls back to a single
// photo when only one is given. (File name kept from the former spinning-badge version.)
export function SplitPhotos({
  urls,
  alt,
  className = "",
  zoomOnHover = false,
}: {
  urls: string[];
  alt: string;
  badgeId?: string;
  className?: string;
  zoomOnHover?: boolean;
}) {
  const zoom = zoomOnHover ? "transition-transform duration-700 group-hover:scale-105" : "";
  const [a, b] = urls;
  return (
    <div className={`relative aspect-[4/3] overflow-hidden bg-beige-dark ${className}`}>
      {b ? (
        <div className="grid h-full grid-cols-2 gap-[3px] bg-cream">
          <div className="overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a} alt={alt} className={`h-full w-full object-cover ${zoom}`} />
          </div>
          <div className="overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b} alt="" className={`h-full w-full object-cover ${zoom}`} />
          </div>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a} alt={alt} className={`h-full w-full object-cover ${zoom}`} />
      )}
    </div>
  );
}
