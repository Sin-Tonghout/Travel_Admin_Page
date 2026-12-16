import { bannerStateOf, todayString } from "@/features/content/lib/bannerRules";
import { banners } from "@/features/content/lib/bannerStore";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import type { Actor } from "@/features/content/services/contentService";
import { ApiError } from "@/services/api-error";
import type { Banner, BannerFilters, BannerInput, BannerListItem } from "@/types/content";
import { announceBanner } from "@/features/content/lib/announce";

// Mock "database": mutates the shared `banners` array in place. Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const IMAGE = /^(https?:\/\/|data:image\/)\S+$/;
const LINK = /^(\/\S*|https?:\/\/\S+)$/;

const view = (b: Banner): BannerListItem => ({ ...clone(b), state: bannerStateOf(b, todayString()) });

function find(id: string): Banner {
  const banner = banners.find((b) => b.id === id);
  if (!banner) throw new ApiError(404, `Banner ${id} was not found.`);
  return banner;
}

function validate(input: BannerInput) {
  if (input.title.trim().length < 3) throw new ApiError(422, "Enter a title (at least 3 characters).");
  if (!IMAGE.test(input.imageUrl.trim())) throw new ApiError(422, "Add an image link starting with http:// or https://.");
  if (!LINK.test(input.linkUrl.trim())) {
    throw new ApiError(422, "The link must start with / (a page on your site) or http:// or https://.");
  }
  for (const d of [input.startDate, input.endDate]) {
    if (d !== null && !DATE.test(d)) throw new ApiError(422, "Enter valid dates.");
  }
  if (input.startDate && input.endDate && input.endDate < input.startDate) {
    throw new ApiError(422, "The end date can't be before the start date.");
  }
}

/** A banner is live when it is not paused. Only Admin and above can make one live or edit a live one. */
function assertCanChange(actor: Actor, current: Banner | null, nextPaused: boolean) {
  if (canPublishContent(actor.role)) return;
  if (!nextPaused || (current && !current.paused)) {
    throw new ApiError(403, "Only an Admin can make a banner live or edit a live banner.");
  }
}

const tidy = (input: BannerInput): BannerInput => ({
  ...input,
  title: input.title.trim(),
  imageUrl: input.imageUrl.trim(),
  linkUrl: input.linkUrl.trim(),
  startDate: input.startDate || null,
  endDate: input.endDate || null,
});

export async function listBanners(filters: BannerFilters): Promise<BannerListItem[]> {
  await delay();
  return banners
    .map(view)
    .filter((b) => filters.state === "all" || b.state === filters.state)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createBanner(input: BannerInput, actor: Actor): Promise<Banner> {
  await delay();
  const clean = tidy(input);
  validate(clean);
  assertCanChange(actor, null, clean.paused);
  const nextNumber = Math.max(0, ...banners.map((b) => Number(b.id.replace("b", "")) || 0)) + 1;
  const now = new Date().toISOString();
  const banner: Banner = { ...clean, id: `b${nextNumber}`, createdAt: now, updatedAt: now };
  banners.push(banner);
  announceBanner(banner, "created", actor);
  return clone(banner);
}

export async function updateBanner(id: string, input: BannerInput, actor: Actor): Promise<Banner> {
  await delay();
  const existing = find(id);
  const clean = tidy(input);
  validate(clean);
  assertCanChange(actor, existing, clean.paused);
  const wasLive = !existing.paused;
  Object.assign(existing, clean, { updatedAt: new Date().toISOString() });
  const verb = wasLive && clean.paused ? "paused" : !wasLive && !clean.paused ? "resumed" : "updated";
  announceBanner(existing, verb, actor, { notify: verb !== "updated" });
  return clone(existing);
}

export async function setBannerPaused(id: string, paused: boolean, actor: Actor): Promise<Banner> {
  await delay();
  const existing = find(id);
  assertCanChange(actor, existing, paused);
  existing.paused = paused;
  existing.updatedAt = new Date().toISOString();
  announceBanner(existing, paused ? "paused" : "resumed", actor);
  return clone(existing);
}

export async function deleteBanner(id: string, actor: Actor): Promise<void> {
  await delay();
  const existing = find(id);
  if (!canDeleteContent(actor.role)) throw new ApiError(403, "Only an Admin can delete banners.");
  banners.splice(banners.indexOf(existing), 1);
  announceBanner(existing, "deleted", actor);
}