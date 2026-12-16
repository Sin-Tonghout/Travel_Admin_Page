import { CalendarX, CheckCircle2, Clock, PauseCircle } from "lucide-react";
import { bannerStateLabels } from "@/features/content/lib/bannerRules";
import { cn } from "@/lib/utils";
import type { BannerState } from "@/types/content";

const icons = { active: CheckCircle2, scheduled: Clock, expired: CalendarX, paused: PauseCircle } as const;

/** State is shown with an icon and text, never color alone. */
export function BannerStateBadge({ state }: { state: BannerState }) {
  const Icon = icons[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        state === "active" ? "border-transparent bg-primary text-primary-foreground" : "bg-surface-muted text-foreground-muted",
      )}
    >
      <Icon className="size-3" aria-hidden />
      {bannerStateLabels[state]}
    </span>
  );
}

export function BannerThumb({ src, className }: { src: string; className?: string }) {
  // Decorative: the title next to it already names the banner.
  return <img src={src} alt="" className={cn("aspect-[3/1] rounded-md border object-cover", className)} />;
}