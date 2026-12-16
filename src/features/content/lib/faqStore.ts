import { seedFaqGroups, seedFaqs } from "@/features/content/data/seed";
import type { Faq, FaqGroup } from "@/types/content";

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
export const faqGroups: FaqGroup[] = structuredClone(seedFaqGroups);
export const faqs: Faq[] = structuredClone(seedFaqs);