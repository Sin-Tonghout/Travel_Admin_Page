import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import {
  createStaff,
  deleteStaff,
  getStaffMember,
  listStaff,
  setStaffStatus,
  updateStaff,
} from "@/features/staff/services/staffService";
import { useCurrentUser } from "@/hooks/useAuth";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { Role } from "@/types/auth";
import type { StaffFilters, StaffInput, StaffStatus } from "@/types/staff";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export function useStaffList(filters: StaffFilters) {
  return useQuery({
    queryKey: queryKeys.staff.list(JSON.stringify(filters)),
    queryFn: () => listStaff(filters),
    placeholderData: keepPreviousData,
  });
}

export function useStaffMember(id: string) {
  return useQuery({
    queryKey: queryKeys.staff.detail(id),
    queryFn: () => getStaffMember(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.staff.all });
}

export function useCreateStaff() {
  const invalidate = useInvalidate();
  const actor = useCurrentUser();
  return useMutation({
    mutationFn: (input: StaffInput) => createStaff(input, actor),
    onSuccess: (m) => {
      invalidate();
      toast.success(`${m.name} was added`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdateStaff(id: string) {
  const invalidate = useInvalidate();
  const actor = useCurrentUser();
  return useMutation({
    mutationFn: (input: { name: string; role: Role }) => updateStaff(id, input, actor),
    onSuccess: (m) => {
      invalidate();
      toast.success(`${m.name} saved`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useSetStaffStatus() {
  const invalidate = useInvalidate();
  const actor = useCurrentUser();
  return useMutation({
    mutationFn: (v: { id: string; status: StaffStatus }) => setStaffStatus(v.id, v.status, actor),
    onSuccess: (m) => {
      invalidate();
      toast.success(m.status === "suspended" ? `${m.name} was suspended` : `${m.name} is active again`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useDeleteStaff() {
  const invalidate = useInvalidate();
  const actor = useCurrentUser();
  return useMutation({
    mutationFn: (id: string) => deleteStaff(id, actor),
    onSuccess: () => {
      invalidate();
      toast.success("Staff member deleted");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}