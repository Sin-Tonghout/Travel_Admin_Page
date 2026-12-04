import { CircleCheck, PauseCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge/Badge";
import { categoryLabels } from "@/features/suppliers/lib/categories";
import type { SupplierCategory, SupplierStatus } from "@/types/supplier";

export function CategoryBadge({ category }: { category: SupplierCategory }) {
  return <Badge variant="neutral">{categoryLabels[category]}</Badge>;
}

export function SupplierStatusBadge({ status }: { status: SupplierStatus }) {
  return status === "active" ? (
    <Badge variant="success" icon={<CircleCheck className="size-3" />}>
      Active
    </Badge>
  ) : (
    <Badge variant="neutral" icon={<PauseCircle className="size-3" />}>
      Inactive
    </Badge>
  );
}