import { Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input/Input";
import { Label } from "@/components/ui/label/Label";
import { discountLabel } from "@/features/promotions/lib/format";
import { checkCoupon, lookupCoupon } from "@/features/promotions/services/promotionService";
import type { AppliedCoupon } from "@/types/promotion";

interface Props {
  /** The coupon a booking already has, when editing. */
  initialCode?: string;
  bookingId?: string;
  applied: AppliedCoupon | null;
  /** Why the applied coupon no longer fits the order, if it doesn't. */
  problem: string | null;
  tourId: string;
  subtotal: number;
  onChange: (coupon: AppliedCoupon | null) => void;
}

export function CouponField({ initialCode, bookingId, applied, problem, tourId, subtotal, onChange }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // When editing a booking that already used a coupon, load its definition once.
  useEffect(() => {
    if (!initialCode) return;
    let cancelled = false;
    lookupCoupon(initialCode).then((c) => {
      if (!cancelled && c) onChange(c);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  const apply = async () => {
    if (!code.trim()) return setError("Enter a coupon code.");
    if (!tourId || subtotal <= 0) return setError("Choose a tour and add travelers first.");
    setLoading(true);
    setError("");
    try {
      onChange(await checkCoupon(code, { tourId, subtotal, bookingId }));
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check this coupon.");
    } finally {
      setLoading(false);
    }
  };

  if (applied) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-muted p-2.5 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <Tag className="size-4 shrink-0" aria-hidden />
            <div className="min-w-0">
              <p className="font-semibold">{applied.code}</p>
              <p className="truncate text-xs text-foreground-muted">
                {discountLabel(applied)} · {applied.description}
              </p>
            </div>
          </div>
          <Button type="button" size="sm" variant="ghost" aria-label={`Remove coupon ${applied.code}`} onClick={() => onChange(null)}>
            <X className="size-4" aria-hidden />
          </Button>
        </div>
        {problem && (
          <p role="alert" className="text-xs text-danger">
            {problem} Remove the coupon or change the order.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <Label htmlFor="b-coupon">Coupon code</Label>
      <div className="flex gap-2">
        <Input
          id="b-coupon"
          value={code}
          placeholder="WELCOME10"
          invalid={!!error}
          aria-describedby={error ? "b-coupon-error" : undefined}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // don't submit the whole booking form
              apply();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={apply} loading={loading}>
          Apply
        </Button>
      </div>
      {error && (
        <p id="b-coupon-error" role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}