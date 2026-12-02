import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Input } from "@/components/ui/input/Input";
import { Select } from "@/components/ui/select/Select";
import { roleLabels } from "@/lib/permissions";
import type { Role } from "@/types/auth";
import type { StaffInput, StaffMember } from "@/types/staff";

const schema = z.object({
  name: z.string().trim().min(2, "Enter the person's name"),
  email: z.string().trim().email("Enter a valid email address"),
  role: z.enum(["super_admin", "admin", "manager", "staff"]),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  mode: "create" | "edit";
  initial?: StaffMember;
  /** The roles the signed-in person may hand out. */
  allowedRoles: Role[];
  /** Editing your own account: the role is locked. */
  isSelf?: boolean;
  onSubmit: (input: StaffInput) => void;
  isSubmitting: boolean;
  cancelTo: string;
}

export function StaffForm({ mode, initial, allowedRoles, isSelf = false, onSubmit, isSubmitting, cancelTo }: Props) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      email: initial?.email ?? "",
      role: initial?.role ?? "staff",
    },
  });

  // Always include the current role so the select can show it, even when it can't be picked again.
  const roleOptions = Array.from(new Set([...(initial ? [initial.role] : []), ...allowedRoles])).map((r) => ({
    value: r,
    label: roleLabels[r],
  }));

  const submit = handleSubmit((v) => onSubmit({ name: v.name.trim(), email: v.email.trim(), role: v.role }));

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <FormField id="s-name" label="Full name" required error={errors.name?.message}>
            <Input
              id="s-name"
              placeholder="Jane Doe"
              invalid={!!errors.name}
              aria-describedby={errors.name ? "s-name-error" : undefined}
              {...register("name")}
            />
          </FormField>
          <FormField
            id="s-email"
            label="Email"
            required
            error={errors.email?.message}
            hint={mode === "edit" ? "The email identifies the account and can't be changed." : undefined}
          >
            <Input
              id="s-email"
              type="email"
              leadingIcon={<Mail />}
              placeholder="jane@example.com"
              disabled={mode === "edit"}
              invalid={!!errors.email}
              aria-describedby={errors.email ? "s-email-error" : undefined}
              {...register("email")}
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormField
              id="s-role"
              label="Role"
              required
              hint={isSelf ? "You can't change your own role." : undefined}
            >
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select
                    id="s-role"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={roleOptions}
                    disabled={isSelf}
                  />
                )}
              />
            </FormField>
            <p className="mt-1 text-xs text-foreground-muted">
              See what each role can open on the{" "}
              <Link to="/admin/staff/roles" className="text-primary hover:underline">
                role permissions
              </Link>{" "}
              page.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={isSubmitting}>
          {mode === "create" ? "Add staff member" : "Save changes"}
        </Button>
        <Button asChild variant="ghost">
          <Link to={cancelTo}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}