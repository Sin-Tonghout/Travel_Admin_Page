import { useQuery } from "@tanstack/react-query";
import { useContentMutation } from "@/features/content/hooks/useContentMutation";
import {
  createFaq,
  createGroup,
  deleteFaq,
  deleteGroup,
  listFaqData,
  moveFaq,
  moveGroup,
  renameGroup,
  setFaqPublished,
  updateFaq,
} from "@/features/content/services/faqService";
import { queryKeys } from "@/services/query-keys";
import type { FaqInput, MoveDirection } from "@/types/content";

export function useFaqData() {
  return useQuery({ queryKey: [...queryKeys.content.all, "faqs"], queryFn: listFaqData });
}

export const useCreateGroup = () =>
  useContentMutation((name: string, actor) => createGroup(name, actor), "Group added");

export const useRenameGroup = () =>
  useContentMutation((v: { id: string; name: string }, actor) => renameGroup(v.id, v.name, actor), "Group renamed");

export const useMoveGroup = () =>
  useContentMutation((v: { id: string; direction: MoveDirection }, actor) => moveGroup(v.id, v.direction, actor));

export const useDeleteGroup = () =>
  useContentMutation((id: string, actor) => deleteGroup(id, actor), "Group deleted");

export const useCreateFaq = () =>
  useContentMutation((input: FaqInput, actor) => createFaq(input, actor), "Question added");

export const useUpdateFaq = () =>
  useContentMutation((v: { id: string; input: FaqInput }, actor) => updateFaq(v.id, v.input, actor), "Question saved");

export const useSetFaqPublished = () =>
  useContentMutation(
    (v: { id: string; published: boolean }, actor) => setFaqPublished(v.id, v.published, actor),
    "Question updated",
  );

export const useMoveFaq = () =>
  useContentMutation((v: { id: string; direction: MoveDirection }, actor) => moveFaq(v.id, v.direction, actor));

export const useDeleteFaq = () =>
  useContentMutation((id: string, actor) => deleteFaq(id, actor), "Question deleted");