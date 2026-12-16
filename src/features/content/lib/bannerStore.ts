import { seedBanners } from "@/features/content/data/seed";
import type { Banner } from "@/types/content";

const palette = ["#123B52", "#0D9488", "#B45309", "#1D4ED8"];

/** A plain placeholder picture so seeded banners have an image. Phase 10 replaces this with real uploads. */
const art = (label: string, color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='400'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' fill='white' font-family='sans-serif' font-size='56' text-anchor='middle' dominant-baseline='middle'>${label}</text></svg>`,
  )}`;

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
export const banners: Banner[] = seedBanners.map((b, i) => ({
  ...structuredClone(b),
  imageUrl: b.imageUrl || art(b.title, palette[i % palette.length]),
}));