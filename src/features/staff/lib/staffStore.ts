import { addDays, addHours } from "date-fns";
import type { StaffMember } from "@/types/staff";

const ago = (days: number, hours = 0) => addHours(addDays(new Date(), -days), -hours).toISOString();

// Mock "database". It resets when the page reloads. Phase 10 replaces it with API calls.
export const staff: StaffMember[] = [
  { id: "u1", name: "Alex Morgan", email: "alex@travel.test", role: "super_admin", status: "active", createdAt: ago(400), lastSignInAt: ago(0, 1) },
  { id: "u2", name: "Jordan Lee", email: "jordan@travel.test", role: "admin", status: "active", createdAt: ago(300), lastSignInAt: ago(0, 6) },
  { id: "u3", name: "Sam Rivera", email: "sam@travel.test", role: "manager", status: "active", createdAt: ago(240), lastSignInAt: ago(1, 3) },
  { id: "u4", name: "Casey Park", email: "casey@travel.test", role: "staff", status: "active", createdAt: ago(180), lastSignInAt: ago(2) },
  { id: "u5", name: "Priya Nair", email: "priya@travel.test", role: "manager", status: "active", createdAt: ago(120), lastSignInAt: ago(0, 20) },
  { id: "u6", name: "Marco Silva", email: "marco@travel.test", role: "staff", status: "active", createdAt: ago(90), lastSignInAt: ago(5) },
  { id: "u7", name: "Hannah Weiss", email: "hannah@travel.test", role: "staff", status: "suspended", createdAt: ago(200), lastSignInAt: ago(45) },
  { id: "u8", name: "Daniel Okoye", email: "daniel@travel.test", role: "admin", status: "active", createdAt: ago(60), lastSignInAt: ago(3) },
  { id: "u9", name: "Yui Nakamura", email: "yui@travel.test", role: "staff", status: "active", createdAt: ago(2), lastSignInAt: null },
];