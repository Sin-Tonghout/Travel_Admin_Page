import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Input } from "@/components/ui/input/Input";
import { MultiSelect } from "@/components/ui/multi-select/MultiSelect";
import { Select } from "@/components/ui/select/Select";
import { Switch } from "@/components/ui/switch/Switch";
import { Textarea } from "@/components/ui/textarea/Textarea";
import { useSupplierTours } from "@/features/suppliers/hooks/useSuppliers";
import { supplierCategories } from "@/features/suppliers/lib/categories";
import type { Supplier, SupplierInput } from "@/types/supplier";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s().-]{5,}$/;
const WEBSITE = /^https?:\/\/\S+\.\S+$/;

const schema = z.object({
  name: z.string().trim().min(2, "Enter the supplier's name"),
  category: z.enum(["hotel", "transport", "tour_partner"]),
  contactName: z.string().trim(),
  email: z.string().trim().refine((v) => v === "" || EMAIL.test(v), "Enter a valid email address"),
  phone: z.string().trim().refine((v) => v === "" || PHONE.test(v), "Enter a valid phone number"),
  website: z.string().trim().refine((v) => v === "" || WEBSITE.test(v), "Start with http:// or https://"),
  notes: z.string().max(500, "Keep notes under 500 characters"),
  tourIds: z.array(z.string()),
  active: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  mode: "create" | "edit";
  initial?: Supplier;
  onSubmit: (input: SupplierInput) => void;
  isSubmitting: boolean;
  cancelTo: string;
}

export function SupplierForm({ mode, initial, onSubmit, isSubmitting, cancelTo }: Props) {
  const tours = useSupplierTours();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      category: initial?.category ?? "hotel",
      contactName: initial?.contactName ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      website: initial?.website ?? "",
      notes: initial?.notes ?? "",
      tourIds: initial?.tourIds ?? [],
      active: (initial?.status ?? "active") === "active",
    },
  });

  const submit = handleSubmit((v) =>
    onSubmit({
      name: v.name.trim(),
      category: v.category,
      status: v.active ? "active" : "inactive",
      contactName: v.contactName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      website: v.website.trim(),
      notes: v.notes.trim(),
      tourIds: v.tourIds,
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Supplier</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField id="sp-name" label="Name" required error={errors.name?.message}>
            <Input
              id="sp-name"
              placeholder="Angkor Palace Resort"
              invalid={!!errors.name}
              aria-describedby={errors.name ? "sp-name-error" : undefined}
              {...register("name")}
            />
          </FormField>
          <FormField id="sp-category" label="Category" required>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  id="sp-category"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={supplierCategories.map((c) => ({ value: c.value, label: c.label }))}
                />
              )}
            />
          </FormField>
          <label className="flex items-center justify-between gap-4 text-sm sm:col-span-2">
            <span>
              Active
              <span className="block text-xs text-foreground-muted">Inactive suppliers stay on record but are marked as paused.</span>
            </span>
            <Controller
              name="active"
              control={control}
              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Active" />}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField id="sp-contact" label="Contact person" error={errors.contactName?.message}>
            <Input id="sp-contact" placeholder="Sophea Chan" {...register("contactName")} />
          </FormField>
          <FormField id="sp-email" label="Email" error={errors.email?.message}>
            <Input
              id="sp-email"
              type="email"
              leadingIcon={<Mail />}
              invalid={!!errors.email}
              aria-describedby={errors.email ? "sp-email-error" : undefined}
              {...register("email")}
            />
          </FormField>
          <FormField id="sp-phone" label="Phone" error={errors.phone?.message}>
            <Input
              id="sp-phone"
              type="tel"
              leadingIcon={<Phone />}
              placeholder="+855 12 345 678"
              invalid={!!errors.phone}
              aria-describedby={errors.phone ? "sp-phone-error" : undefined}
              {...register("phone")}
            />
          </FormField>
          <FormField id="sp-website" label="Website" error={errors.website?.message}>
            <Input
              id="sp-website"
              placeholder="https://example.com"
              invalid={!!errors.website}
              aria-describedby={errors.website ? "sp-website-error" : undefined}
              {...register("website")}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tours and notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <FormField id="sp-tours" label="Tours this supplier works on" hint="So you can see what depends on them.">
            <Controller
              name="tourIds"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  placeholder="No tours linked"
                  value={field.value}
                  onChange={field.onChange}
                  options={(tours.data ?? []).map((t) => ({ value: t.id, label: t.name }))}
                />
              )}
            />
          </FormField>
          <FormField id="sp-notes" label="Notes" hint="Visible to staff only." error={errors.notes?.message}>
            <Textarea id="sp-notes" rows={4} placeholder="Rates, payment terms, who to call…" {...register("notes")} />
          </FormField>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={isSubmitting}>
          {mode === "create" ? "Add supplier" : "Save changes"}
        </Button>
        <Button asChild variant="ghost">
          <Link to={cancelTo}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}