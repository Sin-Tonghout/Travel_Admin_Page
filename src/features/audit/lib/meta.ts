import { allNavItems } from "@/lib/navigation";
import type { AppModule } from "@/lib/permissions";

/** Modules that can produce audit entries, in the order they appear in the filter. */
export const auditModules: AppModule[] = [
  "bookings",
  "tours",
  "destinations",
  "availability",
  "customers",
  "payments",
  "reviews",
  "promotions",
  "staff",
  "suppliers",
  "content",
  "settings",
];

export const moduleLabel = (module: AppModule) => allNavItems.find((i) => i.module === module)?.label ?? module;