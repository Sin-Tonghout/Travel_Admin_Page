import { staff } from "@/features/staff/lib/staffStore";
import { roleLabels } from "@/lib/permissions";
import { ApiError } from "@/services/api-error";
import type { Role, User } from "@/types/auth";
import type { StaffFilters, StaffInput, StaffMember, StaffStatus } from "@/types/staff";
import { emitNotification } from "@/features/notifications/lib/events";


// Mock "database": mutates the shared `staff` array in place.
// These rules stand in for what a real backend must enforce. Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function find(id: string): StaffMember {
  const member = staff.find((s) => s.id === id);
  if (!member) throw new ApiError(404, `Staff member ${id} was not found.`);
  return member;
}

const otherActiveSuperAdmins = (excludeId: string) =>
  staff.filter((s) => s.id !== excludeId && s.role === "super_admin" && s.status === "active").length;

/** Only a Super Admin may touch a Super Admin account. */
function assertCanManage(actor: User, target: Pick<StaffMember, "role">) {
  if (target.role === "super_admin" && actor.role !== "super_admin") {
    throw new ApiError(403, "Only a Super Admin can manage Super Admin accounts.");
  }
}

/** Blocks anything that would leave the system without an active Super Admin. */
function assertNotLastSuperAdmin(target: StaffMember) {
  if (target.role === "super_admin" && target.status === "active" && otherActiveSuperAdmins(target.id) === 0) {
    throw new ApiError(409, "There must always be at least one active Super Admin.");
  }
}

export async function listStaff(filters: StaffFilters = {}): Promise<StaffMember[]> {
  await delay();
  return clone(
    staff
      .filter((s) => !filters.role || s.role === filters.role)
      .filter((s) => !filters.status || s.status === filters.status)
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
}

export async function getStaffMember(id: string): Promise<StaffMember> {
  await delay();
  return clone(find(id));
}

export async function createStaff(input: StaffInput, actor: User): Promise<StaffMember> {
  await delay();
  const name = input.name.trim();
  const email = input.email.trim();
  if (name.length < 2) throw new ApiError(422, "Enter a name (at least 2 characters).");
  if (!EMAIL.test(email)) throw new ApiError(422, "Enter a valid email address.");
  if (staff.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError(409, "A staff member with this email already exists.");
  }
  if (input.role === "super_admin" && actor.role !== "super_admin") {
    throw new ApiError(403, "Only a Super Admin can create another Super Admin.");
  }

  const nextNumber = Math.max(0, ...staff.map((s) => Number(s.id.replace("u", "")) || 0)) + 1;
  const member: StaffMember = {
    id: `u${nextNumber}`,
    name,
    email,
    role: input.role,
    status: "active",
    createdAt: new Date().toISOString(),
    lastSignInAt: null,
  };
  staff.push(member);
  emitNotification({
    kind: "staff",
    title: "Staff member added",
    body: `${member.name} · ${roleLabels[member.role]}`,
    href: `/admin/staff/${member.id}/edit`,
  });
  return clone(member);
}

export async function updateStaff(
  id: string,
  input: Pick<StaffInput, "name" | "role">,
  actor: User,
): Promise<StaffMember> {
  await delay();
  const member = find(id);
  assertCanManage(actor, member);

  const name = input.name.trim();
  if (name.length < 2) throw new ApiError(422, "Enter a name (at least 2 characters).");

  const previousRole = member.role;
  if (input.role !== member.role) {
    if (member.id === actor.id) throw new ApiError(403, "You can't change your own role.");
    if (input.role === "super_admin" && actor.role !== "super_admin") {
      throw new ApiError(403, "Only a Super Admin can give someone the Super Admin role.");
    }
    assertNotLastSuperAdmin(member);
  }

  member.name = name;
  member.role = input.role;
  if (previousRole !== member.role) {
    emitNotification({
      kind: "staff",
      title: "Role changed",
      body: `${member.name}: ${roleLabels[previousRole]} → ${roleLabels[member.role]}`,
      href: `/admin/staff/${member.id}/edit`,
    });
  }
  return clone(member);
}

export async function setStaffStatus(id: string, status: StaffStatus, actor: User): Promise<StaffMember> {
  await delay();
  const member = find(id);
  assertCanManage(actor, member);
  if (status === "suspended") {
    if (member.id === actor.id) throw new ApiError(403, "You can't suspend your own account.");
    assertNotLastSuperAdmin(member);
  }
  member.status = status;
  emitNotification({
    kind: "staff",
    title: status === "suspended" ? "Staff member suspended" : "Staff member reactivated",
    body: member.name,
    href: `/admin/staff/${member.id}/edit`,
  });
  return clone(member);
}

export async function deleteStaff(id: string, actor: User): Promise<void> {
  await delay();
  const member = find(id);
  assertCanManage(actor, member);
  if (member.id === actor.id) throw new ApiError(403, "You can't delete your own account.");
  assertNotLastSuperAdmin(member);
  staff.splice(staff.indexOf(member), 1);
  emitNotification({ kind: "staff", title: "Staff member removed", body: member.name, href: "/admin/staff" });
}

/**
 * Demo sign-in, standing in for real authentication (Phase 10).
 * A known staff email signs in as that person, with their own role. Suspended accounts are refused.
 * Any other email works as before: it signs in as the demo account for the chosen role.
 */
export async function signIn(email: string, demoRole: Role): Promise<User> {
  await delay(600);
  const wanted = email.trim().toLowerCase();
  const member =
    staff.find((s) => s.email.toLowerCase() === wanted) ??
    staff.find((s) => s.role === demoRole && s.status === "active");

  if (!member) throw new ApiError(401, `There is no active ${roleLabels[demoRole]} account to sign in as.`);
  if (member.status === "suspended") {
    throw new ApiError(403, "This account is suspended. Ask a Super Admin to reactivate it.");
  }

  member.lastSignInAt = new Date().toISOString();
  return { id: member.id, name: member.name, email: member.email, role: member.role };
}