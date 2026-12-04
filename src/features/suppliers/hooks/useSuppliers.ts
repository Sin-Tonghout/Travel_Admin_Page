import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import {
  createSupplier,
  deleteSupplier,
  getSupplier,
  listSuppliers,
  listSupplierTours,
  setSupplierStatus,
  updateSupplier,
} from "@/features/suppliers/services/supplierService";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { SupplierFilters, SupplierInput, SupplierStatus } from "@/types/supplier";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export function useSupplierList(filters: SupplierFilters) {
  return useQuery({
    queryKey: queryKeys.suppliers.list(JSON.stringify(filters)),
    queryFn: () => listSuppliers(filters),
    placeholderData: keepPreviousData,
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: queryKeys.suppliers.detail(id),
    queryFn: () => getSupplier(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

export function useSupplierTours() {
  return useQuery({ queryKey: queryKeys.suppliers.tours, queryFn: listSupplierTours });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.suppliers.all });
}

export function useCreateSupplier() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: SupplierInput) => createSupplier(input),
    onSuccess: (s) => {
      invalidate();
      toast.success(`${s.name} was added`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdateSupplier(id: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: SupplierInput) => updateSupplier(id, input),
    onSuccess: (s) => {
      invalidate();
      toast.success(`${s.name} saved`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useSetSupplierStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id: string; status: SupplierStatus }) => setSupplierStatus(v.id, v.status),
    onSuccess: (s) => {
      invalidate();
      toast.success(s.status === "active" ? `${s.name} is active again` : `${s.name} was marked inactive`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useDeleteSupplier() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => deleteSupplier(id),
    onSuccess: () => {
      invalidate();
      toast.success("Supplier deleted");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}