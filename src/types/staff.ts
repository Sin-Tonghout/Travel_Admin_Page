import type { Role } from "./auth";

export type StaffStatus = "active" | "suspended";

export interface StaffMember {
  /** Matches the id on the signed-in user, so the list can mark "you". */
  id: string;
  name: string;
  email: string;
  role: Role;
  status: StaffStatus;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp, or null when the person has never signed in. */
  lastSignInAt: string | null;
}

/** What the create and edit forms submit. */
export interface StaffInput {
  name: string;
  email: string;
  role: Role;
}

export interface StaffFilters {
  role?: Role;
  status?: StaffStatus;
}