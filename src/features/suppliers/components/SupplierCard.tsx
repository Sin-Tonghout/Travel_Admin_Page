import { CategoryBadge, SupplierStatusBadge } from "@/features/suppliers/components/SupplierBadges";
import type { SupplierListItem } from "@/types/supplier";

export function SupplierCard({ supplier }: { supplier: SupplierListItem }) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-primary">{supplier.name}</p>
          <p className="truncate text-xs text-foreground-muted">
            {supplier.contactName || "No contact"}
            {supplier.phone ? ` · ${supplier.phone}` : ""}
          </p>
        </div>
        <SupplierStatusBadge status={supplier.status} />
      </div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <CategoryBadge category={supplier.category} />
        <span className="text-foreground-muted">
          {supplier.tourCount} {supplier.tourCount === 1 ? "tour" : "tours"}
        </span>
      </div>
    </div>
  );
}