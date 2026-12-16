import { seedEntries } from "@/features/content/data/seed";
import type { ContentEntry } from "@/types/content";

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
export const entries: ContentEntry[] = structuredClone(seedEntries);