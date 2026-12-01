import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format, parseISO } from "date-fns";
import { Wand2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { DatePicker } from "@/components/ui/date-picker/DatePicker";
import { Input } from "@/components/ui/input/Input";
import { MultiSelect } from "@/components/ui/multi-select/MultiSelect";
import { Select } from "@/components/ui/select/Select";
import { Switch } from "@/components/ui/switch/Switch";
import { usePromotionTours } from "@/features/promotions/hooks/usePromotions";
import type { Coupon, CouponInput } from "@/types/promotion";

const requiredDate = z
  .date()
  .optional()
  .refine((d) => d !== undefined, "Pick a date");

const schema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Use at least 3 characters")
      .max(20, "Use at most 20 characters")
      .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers and dashes only"),
    description: z.string().trim().min(3, "Add a short description").max(120, "Keep it under 120 characters"),
    type: z.enum(["percent", "fixed"]),
    value: z
      .string()
      .regex(/^\d+$/, "Enter a whole number")
      .refine((v) => Number(v) >= 1, "Must be at least 1"),
    minSpend: z.string().regex(/^\d+$/, "Enter a whole number (0 for none)"),
    startsAt: requiredDate,
    endsAt: requiredDate,
    usageLimit: z.string().regex(/^\d*$/, "Enter a whole number, or leave empty for unlimited"),
    tourIds: z.array(z.string()),
    paused: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.type === "percent" && Number(v.value) > 100) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "A percentage can't be more than 100" });
    }
    if (v.startsAt && v.endsAt && v.endsAt < v.startsAt) {
      ctx.addIssue({ code: "custom", path: ["endsAt"], message: "The end date can't be before the start date" });
    }
    if (v.usageLimit !== "" && Number(v.usageLimit) < 1) {
      ctx.addIssue({ code: "custom", path: ["usageLimit"], message: "Must be at least 1, or leave empty" });
    }
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  mode: "create" | "edit";
  initial?: Coupon;
  /** Redemptions so far. The code is locked once a coupon has been used. */
  usedCount?: number;
  onSubmit: (input: CouponInput) => void;
  isSubmitting: boolean;
  cancelTo: string;
}

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const randomCode = () => `PROMO-${Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join("")}`;

export function CouponForm({ mode, initial, usedCount = 0, onSubmit, isSubmitting, cancelTo }: Props) {
  const tours = usePromotionTours();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: initial?.code ?? "",
      description: initial?.description ?? "",
      type: initial?.type ?? "percent",
      value: String(initial?.value ?? 10),
      minSpend: String(initial?.minSpend ?? 0),
      startsAt: initial ? parseISO(initial.startsAt) : new Date(),
      endsAt: initial ? parseISO(initial.endsAt) : addDays(new Date(), 30),
      usageLimit: initial?.usageLimit == null ? "" : String(initial.usageLimit),
      tourIds: initial?.tourIds ?? [],
      paused: initial?.paused ?? false,
    },
  });

  const type = watch("type");
  const codeLocked = mode === "edit" && usedCount > 0;

  const submit = handleSubmit((v) =>
    onSubmit({
      code: v.code.trim().toUpperCase(),
      description: v.description.trim(),
      type: v.type,
      value: Number(v.value),
      minSpend: Number(v.minSpend),
      startsAt: format(v.startsAt as Date, "yyyy-MM-dd"),
      endsAt: format(v.endsAt as Date, "yyyy-MM-dd"),
      usageLimit: v.usageLimit === "" ? null : Number(v.usageLimit),
      tourIds: v.tourIds,
      paused: v.paused,
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Coupon</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="c-code"
            label="Code"
            required
            error={errors.code?.message}
            hint={codeLocked ? "The code can't change after the coupon has been used." : "Customers type this at checkout."}
          >
            <div className="flex gap-2">
              <Input
                id="c-code"
                placeholder="SUMMER20"
                disabled={codeLocked}
                invalid={!!errors.code}
                aria-describedby={errors.code ? "c-code-error" : undefined}
                {...register("code")}
              />
              {!codeLocked && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setValue("code", randomCode(), { shouldValidate: true })}
                >
                  <Wand2 className="size-4" aria-hidden /> Generate
                </Button>
              )}
            </div>
          </FormField>
          <FormField id="c-desc" label="Description" required error={errors.description?.message}>
            <Input
              id="c-desc"
              placeholder="Summer sale"
              invalid={!!errors.description}
              aria-describedby={errors.description ? "c-desc-error" : undefined}
              {...register("description")}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Discount</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <FormField id="c-type" label="Type" required>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Select
                  id="c-type"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: "percent", label: "Percentage off" },
                    { value: "fixed", label: "Fixed amount off" },
                  ]}
                />
              )}
            />
          </FormField>
          <FormField
            id="c-value"
            label={type === "percent" ? "Percent off" : "Dollars off"}
            required
            error={errors.value?.message}
          >
            <Input
              id="c-value"
              type="number"
              min={1}
              inputMode="numeric"
              invalid={!!errors.value}
              aria-describedby={errors.value ? "c-value-error" : undefined}
              {...register("value")}
            />
          </FormField>
          <FormField id="c-min" label="Minimum spend ($)" hint="0 means no minimum." error={errors.minSpend?.message}>
            <Input
              id="c-min"
              type="number"
              min={0}
              inputMode="numeric"
              invalid={!!errors.minSpend}
              aria-describedby={errors.minSpend ? "c-min-error" : undefined}
              {...register("minSpend")}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Availability</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField id="c-start" label="Starts" required error={errors.startsAt?.message}>
            <Controller
              name="startsAt"
              control={control}
              render={({ field }) => (
                <DatePicker id="c-start" value={field.value} onChange={field.onChange} invalid={!!errors.startsAt} />
              )}
            />
          </FormField>
          <FormField id="c-end" label="Ends" required error={errors.endsAt?.message}>
            <Controller
              name="endsAt"
              control={control}
              render={({ field }) => (
                <DatePicker id="c-end" value={field.value} onChange={field.onChange} invalid={!!errors.endsAt} />
              )}
            />
          </FormField>
          <FormField
            id="c-limit"
            label="Usage limit"
            hint={usedCount > 0 ? `Used ${usedCount} times so far. Leave empty for unlimited.` : "Leave empty for unlimited."}
            error={errors.usageLimit?.message}
          >
            <Input
              id="c-limit"
              type="number"
              min={1}
              inputMode="numeric"
              invalid={!!errors.usageLimit}
              aria-describedby={errors.usageLimit ? "c-limit-error" : undefined}
              {...register("usageLimit")}
            />
          </FormField>
          <FormField id="c-tours" label="Only for these tours" hint="Leave empty to allow every tour.">
            <Controller
              name="tourIds"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  placeholder="All tours"
                  value={field.value}
                  onChange={field.onChange}
                  options={(tours.data ?? []).map((t) => ({ value: t.id, label: t.name }))}
                />
              )}
            />
          </FormField>
          <label className="flex items-center justify-between gap-4 text-sm sm:col-span-2">
            <span>
              Paused
              <span className="block text-xs text-foreground-muted">A paused coupon can't be used on new bookings.</span>
            </span>
            <Controller
              name="paused"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Paused" />
              )}
            />
          </label>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={isSubmitting}>
          {mode === "create" ? "Create coupon" : "Save changes"}
        </Button>
        <Button asChild variant="ghost">
          <Link to={cancelTo}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}