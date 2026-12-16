import { prisma } from "@/lib/prisma";

// Settings of the "formule personnalisée", editable from the admin (Formules section).
export type CustomFormulaSettings = { enabled: boolean; minItems: number; discountPercent: number };

export const DEFAULT_CUSTOM_FORMULA: CustomFormulaSettings = { enabled: true, minItems: 4, discountPercent: 5 };

const KEY = "customFormula";

export function sanitizeCustomFormula(value: unknown): CustomFormulaSettings {
  const v = (value ?? {}) as Partial<Record<keyof CustomFormulaSettings, unknown>>;
  const minItems = Math.round(Number(v.minItems));
  const discountPercent = Number(v.discountPercent);
  return {
    enabled: typeof v.enabled === "boolean" ? v.enabled : DEFAULT_CUSTOM_FORMULA.enabled,
    minItems: minItems >= 2 && minItems <= 20 ? minItems : DEFAULT_CUSTOM_FORMULA.minItems,
    discountPercent:
      discountPercent >= 0 && discountPercent <= 90 ? Math.round(discountPercent * 10) / 10 : DEFAULT_CUSTOM_FORMULA.discountPercent,
  };
}

export async function getCustomFormulaSettings() {
  const row = await prisma.setting.findMany({ where: { key: KEY }, take: 1 }).then((r) => r[0] ?? null);
  return sanitizeCustomFormula(row?.value);
}

export async function saveCustomFormulaSettings(value: unknown) {
  const settings = sanitizeCustomFormula(value);
  await prisma.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: settings }, update: { value: settings } });
  return settings;
}

// Videos shown on the home page, managed from the admin ("Vidéos de l'accueil").
export type HomeVideo = { url: string; title: string };
const HOME_VIDEOS_KEY = "homeVideos";
export const MAX_HOME_VIDEOS = 6;

export function sanitizeHomeVideos(value: unknown): HomeVideo[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => ({
      url: typeof v?.url === "string" ? v.url.trim() : "",
      title: typeof v?.title === "string" ? v.title.trim().slice(0, 80) : "",
    }))
    .filter((v) => /^https:\/\//.test(v.url))
    .slice(0, MAX_HOME_VIDEOS);
}

export async function getHomeVideos() {
  const row = await prisma.setting.findMany({ where: { key: HOME_VIDEOS_KEY }, take: 1 }).then((r) => r[0] ?? null);
  return sanitizeHomeVideos(row?.value);
}

export async function saveHomeVideos(value: unknown) {
  const videos = sanitizeHomeVideos(value);
  await prisma.setting.upsert({
    where: { key: HOME_VIDEOS_KEY },
    create: { key: HOME_VIDEOS_KEY, value: videos },
    update: { value: videos },
  });
  return videos;
}
