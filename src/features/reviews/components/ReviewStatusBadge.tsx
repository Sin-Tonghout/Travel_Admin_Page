import { CircleCheck, Clock, EyeOff } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge/Badge";
import type { ReviewStatus } from "@/types/review";

type Variant = "success" | "warning" | "danger" | "info" | "neutral";

const config: Record<ReviewStatus, { label: string; variant: Variant; icon: ReactNode }> = {
  pending: { label: "Pending", variant: "warning", icon: <Clock className="size-3" /> },
  approved: { label: "Approved", variant: "success", icon: <CircleCheck className="size-3" /> },
  hidden: { label: "Hidden", variant: "neutral", icon: <EyeOff className="size-3" /> },
};

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const { label, variant, icon } = config[status];
  return (
    <Badge variant={variant} icon={icon}>
      {label}
    </Badge>
  );
}