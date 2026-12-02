import { Ban, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge/Badge";
import { roleLabels } from "@/lib/permissions";
import type { Role } from "@/types/auth";
import type { StaffStatus } from "@/types/staff";

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant="neutral">{roleLabels[role]}</Badge>;
}

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  return status === "active" ? (
    <Badge variant="success" icon={<CircleCheck className="size-3" />}>
      Active
    </Badge>
  ) : (
    <Badge variant="danger" icon={<Ban className="size-3" />}>
      Suspended
    </Badge>
  );
}