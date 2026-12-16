import {
  CalendarCheck,
  CalendarDays,
  CreditCard,
  FileText,
  Handshake,
  Luggage,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from "lucide-react";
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
  promotion: {
    label: "Promotions",
    description: "Coupons created, paused or used up",
    icon: Tag,
    module: "promotions",
  },
  supplier: {
    label: "Suppliers",
    description: "Suppliers added, deactivated or removed",
    icon: Handshake,
    module: "suppliers",
  },
  tour: {
    label: "Tours and destinations",
    description: "Tours and destinations created, published or deleted",
    icon: Luggage,
    module: "tours",
  },
  customer: { label: "Customers", description: "Customers blocked or unblocked", icon: Users, module: "customers" },
  staff: {
    label: "Staff",
    description: "Staff added, suspended, removed or given a new role",
    icon: ShieldCheck,
    module: "staff",
  },
  availability: {
    label: "Availability",
    description: "Dates blocked or reopened",
    icon: CalendarDays,
    module: "availability",
  },
  content: {
    label: "Content",
    description: "Posts, pages and banners created, published or deleted",
    icon: FileText,
    module: "content",
  },
};