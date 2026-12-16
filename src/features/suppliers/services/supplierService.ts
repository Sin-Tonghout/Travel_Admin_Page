import { suppliers } from "@/features/suppliers/lib/supplierStore";
import { tours } from "@/mocks/tours";
import { ApiError } from "@/services/api-error";
import type {
  Supplier,
  SupplierDetail,
  SupplierFilters,
  SupplierInput,
  SupplierListItem,
  SupplierStatus,
} from "@/types/supplier";

import { emitNotification } from "@/features/notifications/lib/events";
import { categoryLabels } from "@/features/suppliers/lib/categories";
import { recordAudit } from "@/features/audit/lib/auditStore";

// Mock "database": mutates the shared `suppliers` array in place. Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s().-]{5,}$/;
const WEBSITE = /^https?:\/\/\S+\.\S+$/;

function find(id: string): Supplier {
  const supplier = suppliers.find((s) => s.id === id);
  if (!supplier) throw new ApiError(404, `Supplier ${id} was not found.`);
  return supplier;
}

/** A tour can be deleted after a supplier was linked to it, so only count tours that still exist. */
const liveTourIds = (s: Supplier) => s.tourIds.filter((id) => tours.some((t) => t.id === id));

function view(s: Supplier): SupplierListItem {
  const tourIds = liveTourIds(s);
  return { ...clone(s), tourIds, tourCount: tourIds.length };
}

function validate(input: SupplierInput, existingId?: string) {
  const name = input.name.trim();
  if (name.length < 2) throw new ApiError(422, "Enter the supplier's name (at least 2 characters).");
  if (suppliers.some((s) => s.id !== existingId && s.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError(409, "A supplier with this name already exists.");
  }
  if (input.email.trim() && !EMAIL.test(input.email.trim())) throw new ApiError(422, "Enter a valid email address.");
  if (input.phone.trim() && !PHONE.test(input.phone.trim())) throw new ApiError(422, "Enter a valid phone number.");
  if (input.website.trim() && !WEBSITE.test(input.website.trim())) {
    throw new ApiError(422, "The website must start with http:// or https://.");
  }
  if (input.notes.length > 500) throw new ApiError(422, "Notes can be up to 500 characters.");
  if (input.tourIds.some((id) => !tours.some((t) => t.id === id))) throw new ApiError(422, "Choose valid tours.");
}

const tidy = (input: SupplierInput): SupplierInput => ({
  ...clone(input),
  name: input.name.trim(),
  contactName: input.contactName.trim(),
  email: input.email.trim(),
  phone: input.phone.trim(),
  website: input.website.trim(),
  notes: input.notes.trim(),
});

export async function listSupplierTours(): Promise<{ id: string; name: string }[]> {
  await delay(200);
  return tours.map((t) => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function listSuppliers(filters: SupplierFilters = {}): Promise<SupplierListItem[]> {
  await delay();
  return suppliers
    .filter((s) => !filters.category || s.category === filters.category)
    .filter((s) => !filters.status || s.status === filters.status)
    .map(view)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSupplier(id: string): Promise<SupplierDetail> {
  await delay();
  const supplier = view(find(id));
  return {
    ...supplier,
    tours: supplier.tourIds.map((tid) => ({ id: tid, name: tours.find((t) => t.id === tid)!.name })),
  };
}

export async function createSupplier(input: SupplierInput): Promise<Supplier> {
  await delay();
  validate(input);
  const nextNumber = Math.max(0, ...suppliers.map((s) => Number(s.id.replace("sp", "")) || 0)) + 1;
  const now = new Date().toISOString();
  const supplier: Supplier = { ...tidy(input), id: `sp${nextNumber}`, createdAt: now, updatedAt: now };
  suppliers.push(supplier);
  emitNotification({
    kind: "supplier",
    title: "Supplier added",
    body: `${supplier.name} (${categoryLabels[supplier.category]})`,
    href: `/admin/suppliers/${supplier.id}`,
  });
  recordAudit({
    module: "suppliers",
    action: "added supplier",
    target: supplier.name,
    detail: categoryLabels[supplier.category],
    href: `/admin/suppliers/${supplier.id}`,
  });
  return clone(supplier);
}

export async function setSupplierStatus(id: string, status: SupplierStatus): Promise<Supplier> {
  await delay();
  const supplier = find(id);
  supplier.status = status;
  supplier.updatedAt = new Date().toISOString();
  emitNotification({
    kind: "supplier",
    title: status === "active" ? "Supplier reactivated" : "Supplier deactivated",
    body: supplier.name,
    href: `/admin/suppliers/${supplier.id}`,
  });
  recordAudit({
    module: "suppliers",
    action: status === "active" ? "reactivated supplier" : "deactivated supplier",
    target: supplier.name,
    href: `/admin/suppliers/${supplier.id}`,
  });
  return clone(supplier);
}


export async function updateSupplier(id: string, input: SupplierInput): Promise<Supplier> {
  await delay();
  const existing = find(id);
  validate(input, id);
  Object.assign(existing, tidy(input), { updatedAt: new Date().toISOString() });
  recordAudit({
    module: "suppliers",
    action: "updated supplier",
    target: existing.name,
    href: `/admin/suppliers/${existing.id}`,
  });
  return clone(existing);
}
export async function deleteSupplier(id: string): Promise<void> {
  await delay();
  const supplier = find(id);
  const linked = liveTourIds(supplier).length;
  if (linked > 0) {
    throw new ApiError(
      409,
      `${linked} ${linked === 1 ? "tour uses" : "tours use"} this supplier. Unlink ${linked === 1 ? "it" : "them"} first, or mark the supplier inactive instead.`,
    );
  }
  suppliers.splice(suppliers.indexOf(supplier), 1);
  emitNotification({ kind: "supplier", title: "Supplier deleted", body: supplier.name, href: "/admin/suppliers" });
  recordAudit({ module: "suppliers", action: "deleted supplier", target: supplier.name, href: "/admin/suppliers" });
}