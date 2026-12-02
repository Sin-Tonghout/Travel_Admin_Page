import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { roles } from "@/lib/permissions";
import type { Role } from "@/types/auth";
import type { StaffFilters, StaffStatus } from "@/types/staff";

export function useStaffFilters() {
  const [params, setParams] = useSearchParams();

  const roleParam = params.get("role");
  const statusParam = params.get("status");
  const role = roles.includes(roleParam as Role) ? (roleParam as Role) : undefined;
  const status = statusParam === "active" || statusParam === "suspended" ? statusParam : undefined;

  const filters = useMemo<StaffFilters>(() => ({ role, status }), [role, status]);

  const update = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return {
    filters,
    role,
    status,
    activeCount: (role ? 1 : 0) + (status ? 1 : 0),
    setRole: (value: Role | undefined) => update("role", value),
    setStatus: (value: StaffStatus | undefined) => update("status", value),
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  };
}

export type StaffFilterState = ReturnType<typeof useStaffFilters>;