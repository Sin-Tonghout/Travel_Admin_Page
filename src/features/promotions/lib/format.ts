import { format, parseISO } from "date-fns";
import { formatCurrency } from "@/lib/formatters";
import type { Coupon } from "@/types/promotion";

export const discountLabel = (c: Pick<Coupon, "type" | "value">) =>
  c.type === "percent" ? `${c.value}% off` : `${formatCurrency(c.value)} off`;

export const formatDay = (d: string) => format(parseISO(d), "MMM d, yyyy");

export const formatRange = (c: Pick<Coupon, "startsAt" | "endsAt">) => `${formatDay(c.startsAt)} – ${formatDay(c.endsAt)}`;

export const usageLabel = (used: number, limit: number | null) => (limit === null ? `${used} used` : `${used} / ${limit}`);