import { CouponStatusBadge } from "@/features/promotions/components/CouponStatusBadge";
import { discountLabel, formatRange, usageLabel } from "@/features/promotions/lib/format";
import type { CouponListItem } from "@/types/promotion";

export function CouponCard({ coupon }: { coupon: CouponListItem }) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-primary">{coupon.code}</p>
          <p className="truncate text-xs text-foreground-muted">{coupon.description}</p>
        </div>
        <CouponStatusBadge status={coupon.status} />
      </div>
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-foreground-muted">Discount</dt>
          <dd className="font-medium">{discountLabel(coupon)}</dd>
        </div>
        <div>
          <dt className="text-foreground-muted">Used</dt>
          <dd className="font-medium tabular-nums">{usageLabel(coupon.usedCount, coupon.usageLimit)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-foreground-muted">Valid</dt>
          <dd className="font-medium">{formatRange(coupon)}</dd>
        </div>
      </dl>
    </div>
  );
}