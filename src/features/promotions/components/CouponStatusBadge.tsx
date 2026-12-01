import { Ban, CalendarClock, CalendarX, CircleCheck, Pause } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge/Badge";
import type { CouponStatus } from "@/types/promotion";

type Variant = "success" | "warning" | "danger" | "info" | "neutral";

const config: Record<CouponStatus, { label: string; variant: Variant; icon: ReactNode }> = {
  active: { label: "Active", variant: "success", icon: <CircleCheck className="size-3" /> },
  scheduled: { label: "Scheduled", variant: "info", icon: <CalendarClock className="size-3" /> },
  expired: { label: "Expired", variant: "neutral", icon: <CalendarX className="size-3" /> },
  used_up: { label: "Used up", variant: "warning", icon: <Ban className="size-3" /> },
  paused: { label: "Paused", variant: "neutral", icon: <Pause className="size-3" /> },
};

export function CouponStatusBadge({ status }: { status: CouponStatus }) {
  const { label, variant, icon } = config[status];
  return (
    <Badge variant={variant} icon={icon}>
      {label}
    </Badge>
  );
}