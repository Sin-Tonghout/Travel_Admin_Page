import { format } from "date-fns";
import type { Banner, BannerState } from "@/types/content";

export const bannerStateLabels: Record<BannerState, string> = {
  active: "Active",
  scheduled: "Scheduled",
  expired: "Expired",
  paused: "Paused",
};

export const todayString = () => format(new Date(), "yyyy-MM-dd");

/** Expired wins over paused, like coupons. Missing dates mean "no limit". */
export function bannerStateOf(b: Pick<Banner, "paused" | "startDate" | "endDate">, today: string): BannerState {
  if (b.endDate && b.endDate < today) return "expired";
  if (b.paused) return "paused";
  if (b.startDate && b.startDate > today) return "scheduled";
  return "active";
}