import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import { useActor } from "@/features/content/hooks/useContent";
import type { Actor } from "@/features/content/services/contentService";
import { queryKeys } from "@/services/query-keys";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

/** Runs a service call as the current user, refreshes the Content lists and shows a toast. */
export function useContentMutation<V>(fn: (variables: V, actor: Actor) => Promise<unknown>, success?: string) {
  const qc = useQueryClient();
  const actor = useActor();
  return useMutation({
    mutationFn: (variables: V) => fn(variables, actor),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.content.all });
      if (success) toast.success(success);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}