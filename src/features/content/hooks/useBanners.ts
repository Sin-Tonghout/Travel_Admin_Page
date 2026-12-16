import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useContentMutation } from "@/features/content/hooks/useContentMutation";
import {
  createBanner,
  deleteBanner,
  listBanners,
  setBannerPaused,
  updateBanner,
} from "@/features/content/services/bannerService";
import { queryKeys } from "@/services/query-keys";
import type { BannerFilters, BannerInput } from "@/types/content";

export function useBannerList(filters: BannerFilters) {
  return useQuery({
    queryKey: [...queryKeys.content.all, "banners", JSON.stringify(filters)] as const,
    queryFn: () => listBanners(filters),
    placeholderData: keepPreviousData,
  });
}

export const useCreateBanner = () =>
  useContentMutation((input: BannerInput, actor) => createBanner(input, actor), "Banner created");

export const useUpdateBanner = () =>
  useContentMutation((v: { id: string; input: BannerInput }, actor) => updateBanner(v.id, v.input, actor), "Banner saved");

export const useSetBannerPaused = () =>
  useContentMutation(
    (v: { id: string; paused: boolean }, actor) => setBannerPaused(v.id, v.paused, actor),
    "Banner updated",
  );

export const useDeleteBanner = () =>
  useContentMutation((id: string, actor) => deleteBanner(id, actor), "Banner deleted");