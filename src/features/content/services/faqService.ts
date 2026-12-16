import { faqGroups, faqs } from "@/features/content/lib/faqStore";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import type { Actor } from "@/features/content/services/contentService";
import { ApiError } from "@/services/api-error";
import type { Faq, FaqGroup, FaqInput, MoveDirection } from "@/types/content";
import { auditFaq } from "@/features/content/lib/announce";


// Mock "database": mutates the shared arrays in place. Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);

export interface FaqData {
  groups: FaqGroup[];
  faqs: Faq[];
}

const sortedGroups = () => [...faqGroups].sort((a, b) => a.order - b.order);
const inGroup = (groupId: string) => faqs.filter((f) => f.groupId === groupId).sort((a, b) => a.order - b.order);

function renumberGroups() {
  sortedGroups().forEach((g, i) => {
    g.order = i + 1;
  });
}

function renumberFaqs(groupId: string) {
  inGroup(groupId).forEach((f, i) => {
    f.order = i + 1;
  });
}

function findGroup(id: string): FaqGroup {
  const group = faqGroups.find((g) => g.id === id);
  if (!group) throw new ApiError(404, `FAQ group ${id} was not found.`);
  return group;
}

function findFaq(id: string): Faq {
  const faq = faqs.find((f) => f.id === id);
  if (!faq) throw new ApiError(404, `Question ${id} was not found.`);
  return faq;
}

/** Group structure and ordering change what visitors see, so only Admin and above can touch them. */
function assertOrganizer(actor: Actor) {
  if (!canPublishContent(actor.role)) throw new ApiError(403, "Only an Admin can organize FAQ groups and ordering.");
}

function assertCanChange(actor: Actor, current: Faq | null, nextPublished: boolean) {
  if (canPublishContent(actor.role)) return;
  if (nextPublished || current?.published) {
    throw new ApiError(403, "Only an Admin can publish questions or edit published ones.");
  }
}

function validateGroupName(name: string, existingId?: string): string {
  const clean = name.trim();
  if (clean.length < 2) throw new ApiError(422, "Enter a group name (at least 2 characters).");
  if (clean.length > 60) throw new ApiError(422, "Group names can be up to 60 characters.");
  if (faqGroups.some((g) => g.id !== existingId && g.name.toLowerCase() === clean.toLowerCase())) {
    throw new ApiError(409, "A group with this name already exists.");
  }
  return clean;
}

function validateFaq(input: FaqInput, existingId?: string) {
  const question = input.question.trim();
  const answer = input.answer.trim();
  if (!faqGroups.some((g) => g.id === input.groupId)) throw new ApiError(422, "Choose a valid group.");
  if (question.length < 5 || question.length > 200) throw new ApiError(422, "The question needs 5 to 200 characters.");
  if (answer.length < 10 || answer.length > 2000) throw new ApiError(422, "The answer needs 10 to 2000 characters.");
  if (faqs.some((f) => f.id !== existingId && f.groupId === input.groupId && f.question.toLowerCase() === question.toLowerCase())) {
    throw new ApiError(409, "This group already has the same question.");
  }
}

export async function listFaqData(): Promise<FaqData> {
  await delay();
  return {
    groups: sortedGroups().map(clone),
    faqs: [...faqs].sort((a, b) => a.order - b.order).map(clone),
  };
}

export async function createGroup(name: string, actor: Actor): Promise<FaqGroup> {
  await delay();
  assertOrganizer(actor);
  const clean = validateGroupName(name);
  const nextNumber = Math.max(0, ...faqGroups.map((g) => Number(g.id.replace("g", "")) || 0)) + 1;
  const group: FaqGroup = { id: `g${nextNumber}`, name: clean, order: faqGroups.length + 1 };
  faqGroups.push(group);
  auditFaq("added FAQ group", group.name, actor);
  return clone(group);
}

export async function renameGroup(id: string, name: string, actor: Actor): Promise<FaqGroup> {
  await delay();
  assertOrganizer(actor);
  const group = findGroup(id);
  const before = group.name;
  group.name = validateGroupName(name, id);
  auditFaq("renamed FAQ group", group.name, actor, `Was "${before}"`);
  return clone(group);
}

export async function moveGroup(id: string, direction: MoveDirection, actor: Actor): Promise<void> {
  await delay(150);
  assertOrganizer(actor);
  const list = sortedGroups();
  const index = list.findIndex((g) => g.id === id);
  if (index < 0) throw new ApiError(404, `FAQ group ${id} was not found.`);
  const other = list[direction === "up" ? index - 1 : index + 1];
  if (!other) return;
  const current = list[index];
  [current.order, other.order] = [other.order, current.order];
}

export async function deleteGroup(id: string, actor: Actor): Promise<void> {
  await delay();
  assertOrganizer(actor);
  const group = findGroup(id);
  const count = inGroup(id).length;
  if (count > 0) {
    throw new ApiError(
      409,
      `This group still has ${count} ${count === 1 ? "question" : "questions"}. Move or delete ${count === 1 ? "it" : "them"} first.`,
    );
  }
  faqGroups.splice(faqGroups.indexOf(group), 1);
  renumberGroups();
  auditFaq("deleted FAQ group", group.name, actor);
}


export async function createFaq(input: FaqInput, actor: Actor): Promise<Faq> {
  await delay();
  validateFaq(input);
  assertCanChange(actor, null, input.published);
  const nextNumber = Math.max(0, ...faqs.map((f) => Number(f.id.replace("f", "")) || 0)) + 1;
  const faq: Faq = {
    id: `f${nextNumber}`,
    groupId: input.groupId,
    question: input.question.trim(),
    answer: input.answer.trim(),
    order: inGroup(input.groupId).length + 1,
    published: input.published,
  };
  faqs.push(faq);
  auditFaq(input.published ? "added and published FAQ question" : "added FAQ question", faq.question, actor);
  return clone(faq);
}

export async function updateFaq(id: string, input: FaqInput, actor: Actor): Promise<Faq> {
  await delay();
  const existing = findFaq(id);
  validateFaq(input, id);
  assertCanChange(actor, existing, input.published);
  const wasPublished = existing.published;
  const oldGroupId = existing.groupId;
  if (input.groupId !== oldGroupId) {
    existing.order = inGroup(input.groupId).length + 1; // goes to the end of the new group
    existing.groupId = input.groupId;
    renumberFaqs(oldGroupId);
  }
  existing.question = input.question.trim();
  existing.answer = input.answer.trim();
  existing.published = input.published;
  const action =
    !wasPublished && input.published
      ? "published FAQ question"
      : wasPublished && !input.published
        ? "unpublished FAQ question"
        : "edited FAQ question";
  auditFaq(action, existing.question, actor);
  return clone(existing);
}

export async function setFaqPublished(id: string, published: boolean, actor: Actor): Promise<Faq> {
  await delay();
  const existing = findFaq(id);
  assertCanChange(actor, existing, published);
  existing.published = published;
  auditFaq(published ? "published FAQ question" : "unpublished FAQ question", existing.question, actor);
  return clone(existing);
}

export async function moveFaq(id: string, direction: MoveDirection, actor: Actor): Promise<void> {
  await delay(150);
  assertOrganizer(actor);
  const existing = findFaq(id);
  const list = inGroup(existing.groupId);
  const index = list.findIndex((f) => f.id === id);
  const other = list[direction === "up" ? index - 1 : index + 1];
  if (!other) return;
  [existing.order, other.order] = [other.order, existing.order];
}

export async function deleteFaq(id: string, actor: Actor): Promise<void> {
  await delay();
  const existing = findFaq(id);
  if (!canDeleteContent(actor.role)) throw new ApiError(403, "Only an Admin can delete questions.");
  faqs.splice(faqs.indexOf(existing), 1);
  renumberFaqs(existing.groupId);
  auditFaq("deleted FAQ question", existing.question, actor);
}