import { CalendarCheck, CreditCard, Star, Tag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AppModule } from "@/lib/permissions";
import type { NotificationKind } from "@/types/notification";

/** `module` is the part of the admin a role needs to open to receive this kind of alert. */
export const kindMeta: Record<
  NotificationKind,
  { label: string; description: string; icon: LucideIcon; module: AppModule }
> = {
  booking: { label: "Bookings", description: "New and cancelled bookings", icon: CalendarCheck, module: "bookings" },
  payment: {
    label: "Payments",
    description: "Payments received, failed payments and refunds",
    icon: CreditCard,
    module: "payments",
  },
  review: { label: "Reviews", description: "Reviews waiting for moderation", icon: Star, module: "reviews" },
  promotion: { label: "Promotions", description: "Coupons that have run out", icon: Tag, module: "promotions" },
};