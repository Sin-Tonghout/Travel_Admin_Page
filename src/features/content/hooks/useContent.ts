import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import {
  createEntry,
  deleteEntry,
  getEntry,
  listEntries,
  setEntryStatus,
  updateEntry,
  type Actor,
} from "@/features/content/services/contentService";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { EntryFilters, EntryInput, PublishStatus } from "@/types/content";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

/** Signed-out or unknown users are treated as Staff, the most restricted role. */
export function useActor(): Actor {
  const { user } = useAuth();
  return { name: user?.name ?? "Staff", role: user?.role ?? "staff" };
}

export function useEntryList(filters: Pick<EntryFilters, "kind" | "status">) {
  return useQuery({
    queryKey: queryKeys.content.entries(JSON.stringify(filters)),
    queryFn: () => listEntries(filters),
    placeholderData: keepPreviousData,
  });
}

export function useEntry(id: string) {
  return useQuery({
    queryKey: queryKeys.content.entry(id),
    queryFn: () => getEntry(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.content.all });
}

export function useCreateEntry() {
  const invalidate = useInvalidate();
  const actor = useActor();
  return useMutation({
    mutationFn: (input: EntryInput) => createEntry(input, actor),
    onSuccess: (e) => {
      invalidate();
      toast.success(`${e.title} was created`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdateEntry(id: string) {
  const invalidate = useInvalidate();
  const actor = useActor();
  return useMutation({
    mutationFn: (input: EntryInput) => updateEntry(id, input, actor),
    onSuccess: (e) => {
      invalidate();
      toast.success(`${e.title} saved`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useSetEntryStatus() {
  const invalidate = useInvalidate();
  const actor = useActor();
  return useMutation({
    mutationFn: (v: { id: string; status: PublishStatus }) => setEntryStatus(v.id, v.status, actor),
    onSuccess: (e) => {
      invalidate();
      toast.success(e.status === "published" ? `${e.title} is published` : `${e.title} is back to draft`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useDeleteEntry() {
  const invalidate = useInvalidate();
  const actor = useActor();
  return useMutation({
    mutationFn: (id: string) => deleteEntry(id, actor),
    onSuccess: () => {
      invalidate();
      toast.success("Entry deleted");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}