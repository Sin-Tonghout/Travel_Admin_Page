import { createContext, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { setAuditActor } from "@/features/audit/lib/auditStore";
import type { ReactNode } from "react";
import type { Role, User } from "@/types/auth";

const STORAGE_KEY = "travel-admin-user";
// Sessions started before staff accounts existed stored only a role.
const LEGACY_ROLE_KEY = "travel-admin-role";

const demoUsers: Record<Role, User> = {
  super_admin: { id: "u1", name: "Alex Morgan", email: "alex@travel.test", role: "super_admin" },
  admin: { id: "u2", name: "Jordan Lee", email: "jordan@travel.test", role: "admin" },
  manager: { id: "u3", name: "Sam Rivera", email: "sam@travel.test", role: "manager" },
  staff: { id: "u4", name: "Casey Park", email: "casey@travel.test", role: "staff" },
};

interface AuthContextValue {
  user: User | null;
  /** Pass the signed-in user, or just a role to sign in as that demo account. */
  login: (next: Role | User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as Partial<User> | null;
      if (
        stored &&
        typeof stored.id === "string" &&
        typeof stored.name === "string" &&
        typeof stored.email === "string" &&
        typeof stored.role === "string" &&
        stored.role in demoUsers
      ) {
        return stored as User;
      }
    }
    const legacy = localStorage.getItem(LEGACY_ROLE_KEY) as Role | null;
    return legacy && legacy in demoUsers ? demoUsers[legacy] : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Signed out until someone logs in. The user is remembered across reloads.
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  // Tell the audit log who is acting. A layout effect runs before any page starts loading data.
  useLayoutEffect(() => {
    setAuditActor(user ? { name: user.name, role: user.role } : null);
  }, [user]);
  const login = useCallback((next: Role | User) => {
    const signedIn = typeof next === "string" ? demoUsers[next] : next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(signedIn));
      localStorage.removeItem(LEGACY_ROLE_KEY);
    } catch {
      // Storage unavailable: the session lasts until the tab closes.
    }
    setUser(signedIn);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_ROLE_KEY);
    } catch {
      // Nothing to clear.
    }
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}