import { BannerStateBadge, BannerThumb } from "@/features/content/components/BannerBadges";
import { bannerSchedule } from "@/features/content/components/bannerColumns";
import type { BannerListItem } from "@/types/content";

export function BannerCard({ banner }: { banner: BannerListItem }) {
  return (
    <div className="space-y-2 rounded-lg border bg-surface p-4">
      <BannerThumb src={banner.imageUrl} className="w-full" />
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{banner.title}</p>
        <BannerStateBadge state={banner.state} />
      </div>
      <p className="text-xs text-foreground-muted">{bannerSchedule(banner)}</p>
      <p className="truncate text-xs text-foreground-muted">{banner.linkUrl}</p>
    </div>
  );
}