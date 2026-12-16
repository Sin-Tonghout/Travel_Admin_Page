import { entries } from "@/features/content/lib/entryStore";
import { announceEntry } from "@/features/content/lib/announce";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import { isValidSlug } from "@/features/content/lib/slug";
import { ApiError } from "@/services/api-error";
import type { Role } from "@/types/auth";
import type { ContentEntry, EntryFilters, EntryInput, PublishStatus } from "@/types/content";

export interface Actor {
  name: string;
  role: Role;
}

// Mock "database": mutates the shared `entries` array in place. Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const IMAGE_URL = /^https?:\/\/\S+$/;

function find(id: string): ContentEntry {
  const entry = entries.find((e) => e.id === id);
  if (!entry) throw new ApiError(404, `Entry ${id} was not found.`);
  return entry;
}

function assertPublishable(input: Pick<EntryInput, "excerpt" | "body">) {
  if (!input.excerpt.trim()) throw new ApiError(422, "Add an excerpt before publishing.");
  if (input.body.trim().length < 20) throw new ApiError(422, "The body needs at least 20 characters before publishing.");
}

function assertCanChange(actor: Actor, current: ContentEntry | null, nextStatus: PublishStatus) {
  if (canPublishContent(actor.role)) return;
  if (nextStatus === "published" || current?.status === "published") {
    throw new ApiError(403, "Only an Admin can publish content or edit published content.");
  }
}

function validate(input: EntryInput, existingId?: string) {
  if (input.title.trim().length < 3) throw new ApiError(422, "Enter a title (at least 3 characters).");
  if (!isValidSlug(input.slug)) {
    throw new ApiError(422, "The slug can only use lowercase letters, numbers and single hyphens.");
  }
  if (entries.some((e) => e.id !== existingId && e.kind === input.kind && e.slug === input.slug)) {
    throw new ApiError(409, "Another entry of this type already uses this slug.");
  }
  if (input.excerpt.length > 200) throw new ApiError(422, "The excerpt can be up to 200 characters.");
  if (input.tags.length > 10 || input.tags.some((t) => t.length > 30)) {
    throw new ApiError(422, "Use up to 10 tags, each up to 30 characters.");
  }
  if (input.coverImage && !IMAGE_URL.test(input.coverImage)) {
    throw new ApiError(422, "The cover image must be a link starting with http:// or https://.");
  }
  if (input.status === "published") assertPublishable(input);
}

const tidy = (input: EntryInput): EntryInput => ({
  ...input,
  title: input.title.trim(),
  slug: input.slug.trim(),
  excerpt: input.excerpt.trim(),
  body: input.body.trim(),
  coverImage: input.coverImage?.trim() || null,
  tags: [...new Set(input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean))],
});

export async function listEntries(filters: Pick<EntryFilters, "kind" | "status">): Promise<ContentEntry[]> {
  await delay();
  return entries
    .filter((e) => e.kind === filters.kind)
    .filter((e) => filters.status === "all" || e.status === filters.status)
    .map(clone)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getEntry(id: string): Promise<ContentEntry> {
  await delay();
  return clone(find(id));
}

export async function createEntry(input: EntryInput, actor: Actor): Promise<ContentEntry> {
  await delay();
  const clean = tidy(input);
  validate(clean);
  assertCanChange(actor, null, clean.status);
  const nextNumber = Math.max(0, ...entries.map((e) => Number(e.id.replace("c", "")) || 0)) + 1;
  const now = new Date().toISOString();
  const entry: ContentEntry = {
    ...clean,
    id: `c${nextNumber}`,
    author: actor.name,
    publishedAt: clean.status === "published" ? now : null,
    createdAt: now,
    updatedAt: now,
  };
  entries.push(entry);
  announceEntry(entry, clean.status === "published" ? "created and published" : "created", actor);
  return clone(entry);
}

export async function updateEntry(id: string, input: EntryInput, actor: Actor): Promise<ContentEntry> {
  await delay();
  const existing = find(id);
  const clean = tidy(input);
  if (clean.kind !== existing.kind) throw new ApiError(422, "An entry can't change between post and page.");
  validate(clean, id);
  assertCanChange(actor, existing, clean.status);
  const wasPublished = existing.status === "published";
  const now = new Date().toISOString();
  Object.assign(existing, clean, {
    publishedAt: clean.status === "published" && !existing.publishedAt ? now : existing.publishedAt,
    updatedAt: now,
  });
  const verb =
    !wasPublished && clean.status === "published"
      ? "published"
      : wasPublished && clean.status === "draft"
        ? "unpublished"
        : "updated";
  announceEntry(existing, verb, actor, { notify: verb !== "updated" });
  return clone(existing);
}

export async function setEntryStatus(id: string, status: PublishStatus, actor: Actor): Promise<ContentEntry> {
  await delay();
  const existing = find(id);
  assertCanChange(actor, existing, status);
  if (status === "published") assertPublishable(existing);
  const now = new Date().toISOString();
  existing.status = status;
  if (status === "published" && !existing.publishedAt) existing.publishedAt = now;
  existing.updatedAt = now;
  announceEntry(existing, status === "published" ? "published" : "unpublished", actor);
  return clone(existing);
}

export async function deleteEntry(id: string, actor: Actor): Promise<void> {
  await delay();
  const existing = find(id);
  if (!canDeleteContent(actor.role)) throw new ApiError(403, "Only an Admin can delete content.");
  entries.splice(entries.indexOf(existing), 1);
  announceEntry(existing, "deleted", actor, { href: "/admin/content" });
}