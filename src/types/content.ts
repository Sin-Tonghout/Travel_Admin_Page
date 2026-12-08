export type PublishStatus = "draft" | "published";
export type EntryKind = "post" | "page";

/** Blog posts and static pages share one shape; `kind` tells them apart. */
export interface ContentEntry {
  id: string;
  kind: EntryKind;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: PublishStatus;
  coverImage: string | null;
  tags: string[];
  author: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EntryInput {
  kind: EntryKind;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: PublishStatus;
  coverImage: string | null;
  tags: string[];
}

export interface EntryFilters {
  kind: EntryKind;
  search: string;
  status: PublishStatus | "all";
}

export type BannerState = "active" | "scheduled" | "expired" | "paused";

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  startDate: string | null; // yyyy-MM-dd
  endDate: string | null; // yyyy-MM-dd
  paused: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FaqGroup {
  id: string;
  name: string;
  order: number;
}

export interface Faq {
  id: string;
  groupId: string;
  question: string;
  answer: string;
  order: number; // position inside its group
  published: boolean;
}