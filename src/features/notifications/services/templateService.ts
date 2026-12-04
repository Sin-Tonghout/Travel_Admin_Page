import { defaultTemplates, unknownPlaceholders } from "@/features/notifications/lib/templates";
import { canAccess } from "@/lib/permissions";
import { ApiError } from "@/services/api-error";
import type { User } from "@/types/auth";
import type { EmailTemplate } from "@/types/notification";

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const store = structuredClone(defaultTemplates);

type Stored = (typeof store)[number];

function toTemplate(t: Stored): EmailTemplate {
  const original = defaultTemplates.find((d) => d.id === t.id)!;
  return { ...t, customized: t.subject !== original.subject || t.body !== original.body };
}

function find(id: string): Stored {
  const template = store.find((t) => t.id === id);
  if (!template) throw new ApiError(404, `Template ${id} was not found.`);
  return template;
}

/** Same people who can open Settings may change what customers are sent. */
function assertCanEdit(actor: User) {
  if (!canAccess(actor.role, "settings")) {
    throw new ApiError(403, "You don't have permission to edit email templates.");
  }
}

export async function listTemplates(): Promise<EmailTemplate[]> {
  await delay();
  return store.map(toTemplate);
}

export async function saveTemplate(
  id: string,
  input: { subject: string; body: string },
  actor: User,
): Promise<EmailTemplate> {
  await delay();
  assertCanEdit(actor);
  const template = find(id);

  const subject = input.subject.trim();
  const body = input.body.trim();
  if (subject.length < 1 || subject.length > 120) throw new ApiError(422, "The subject must be 1 to 120 characters.");
  if (body.length < 10) throw new ApiError(422, "Write a message of at least 10 characters.");

  const unknown = [...unknownPlaceholders(subject), ...unknownPlaceholders(body)];
  if (unknown.length > 0) {
    throw new ApiError(422, `Unknown ${unknown.length === 1 ? "placeholder" : "placeholders"}: ${unknown.map((k) => `{{${k}}}`).join(", ")}.`);
  }

  template.subject = subject;
  template.body = body;
  return toTemplate(template);
}

export async function resetTemplate(id: string, actor: User): Promise<EmailTemplate> {
  await delay();
  assertCanEdit(actor);
  const template = find(id);
  const original = defaultTemplates.find((d) => d.id === id)!;
  template.subject = original.subject;
  template.body = original.body;
  return toTemplate(template);
}