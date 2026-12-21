// Vertical (9:16) videos served from public/videos/prestations, shown first in the
// gallery of the matching prestation page.
const PRODUCT_VIDEOS: Record<string, string> = {
  "photobooth-360": "360-photo",
  "photobooth-normal": "photobooth",
  decorations: "socle",
  "livre-or-audio": "telephone",
};

export function productVideo(slug: string) {
  const name = PRODUCT_VIDEOS[slug];
  return name ? { src: `/videos/prestations/${name}.mp4`, poster: `/videos/prestations/${name}.jpg` } : null;
}
