import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import { listTemplates, resetTemplate, saveTemplate } from "@/features/notifications/services/templateService";
import { useCurrentUser } from "@/hooks/useAuth";
import { queryKeys } from "@/services/query-keys";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export function useTemplates() {
  return useQuery({ queryKey: queryKeys.notifications.templates, queryFn: listTemplates });
}

export function useSaveTemplate() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  return useMutation({
    mutationFn: (v: { id: string; subject: string; body: string }) =>
      saveTemplate(v.id, { subject: v.subject, body: v.body }, user),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications.templates });
      toast.success(`"${t.name}" saved`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useResetTemplate() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  return useMutation({
    mutationFn: (id: string) => resetTemplate(id, user),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications.templates });
      toast.success(`"${t.name}" reset to the default`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}