import type { Role } from "@/types/auth";
import type { EntryKind, PublishStatus } from "@/types/content";

export const statusLabels: Record<PublishStatus, string> = {
  draft: "Draft",
  published: "Published",
};

export const kindLabels: Record<EntryKind, { singular: string; plural: string }> = {
  post: { singular: "post", plural: "posts" },
  page: { singular: "page", plural: "pages" },
};

/** Publish, unpublish and edit published content. Change this line to let Managers publish too. */
export const canPublishContent = (role: Role) => role === "super_admin" || role === "admin";

export const canDeleteContent = (role: Role) => role === "super_admin" || role === "admin";