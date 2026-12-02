import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import {
  getReview,
  getReviewSummary,
  getTourRating,
  listReviews,
  listReviewTours,
  moderateReview,
  removeReply,
  saveReply,
} from "@/features/reviews/services/reviewService";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { ReviewFilters } from "@/types/review";
import { useCurrentUser } from "@/hooks/useAuth";

// TODO: replace with the signed-in user's name (use whatever your booking mutations pass as the actor).
// const ACTOR = "Admin";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export function useReviews(filters: ReviewFilters) {
  return useQuery({
    queryKey: queryKeys.reviews.list(JSON.stringify(filters)),
    queryFn: () => listReviews(filters),
    placeholderData: keepPreviousData,
  });
}

export function useReview(id: string) {
  return useQuery({
    queryKey: queryKeys.reviews.detail(id),
    queryFn: () => getReview(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

export function useReviewSummary(tourId?: string) {
  return useQuery({
    queryKey: queryKeys.reviews.summary(tourId ?? "all"),
    queryFn: () => getReviewSummary(tourId),
    placeholderData: keepPreviousData,
  });
}

export function useTourRating(tourId: string) {
  return useQuery({ queryKey: queryKeys.reviews.tour(tourId), queryFn: () => getTourRating(tourId) });
}

export function useReviewTours() {
  return useQuery({ queryKey: queryKeys.reviews.tours, queryFn: listReviewTours });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.reviews.all });
}

export function useModerateReview() {
  const invalidate = useInvalidate();
  const user = useCurrentUser();
  return useMutation({
    mutationFn: (v: { id: string; action: "approve" | "hide"; reason?: string }) =>
      moderateReview(v.id, v.action, user.name, v.reason),
    onSuccess: (r) => {
      invalidate();
      toast.success(r.status === "approved" ? "Review approved" : "Review hidden");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useSaveReply(id: string) {
  const invalidate = useInvalidate();
  const user = useCurrentUser();
  return useMutation({
    mutationFn: (text: string) => saveReply(id, text, user.name),
    onSuccess: () => {
      invalidate();
      toast.success("Reply saved");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useRemoveReply(id: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: () => removeReply(id),
    onSuccess: () => {
      invalidate();
      toast.success("Reply removed");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}