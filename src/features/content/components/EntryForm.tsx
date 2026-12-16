import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Input } from "@/components/ui/input/Input";
import { Switch } from "@/components/ui/switch/Switch";
import { Textarea } from "@/components/ui/textarea/Textarea";
import { isValidSlug, slugify } from "@/features/content/lib/slug";
import type { ContentEntry, EntryInput, EntryKind } from "@/types/content";

const schema = z
  .object({
    title: z.string().trim().min(3, "Enter a title (at least 3 characters)"),
    slug: z.string().trim().refine(isValidSlug, "Use lowercase letters, numbers and single hyphens"),
    excerpt: z.string().max(200, "Keep the excerpt under 200 characters"),
    body: z.string(),
    tags: z.string(),
    coverImage: z
      .string()
      .trim()
      .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Start with http:// or https://"),
    published: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.published) return;
    if (!v.excerpt.trim()) ctx.addIssue({ code: "custom", path: ["excerpt"], message: "Add an excerpt before publishing" });
    if (v.body.trim().length < 20) {
      ctx.addIssue({ code: "custom", path: ["body"], message: "Write at least 20 characters before publishing" });
    }
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  mode: "create" | "edit";
  kind: EntryKind;
  initial?: ContentEntry;
  onSubmit: (input: EntryInput) => void;
  isSubmitting: boolean;
  cancelTo: string;
  canPublish: boolean;
}

export function EntryForm({ mode, kind, initial, onSubmit, isSubmitting, cancelTo, canPublish }: Props) {
  // The slug follows the title until the person edits it by hand. Existing entries keep their slug.
  const slugEdited = useRef(mode === "edit");
  const locked = !canPublish && initial?.status === "published";
  const noun = kind === "post" ? "post" : "page";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? "",
      slug: initial?.slug ?? "",
      excerpt: initial?.excerpt ?? "",
      body: initial?.body ?? "",
      tags: initial?.tags.join(", ") ?? "",
      coverImage: initial?.coverImage ?? "",
      published: (initial?.status ?? "draft") === "published",
    },
  });

  const titleField = register("title", {
    onChange: (e) => {
      if (!slugEdited.current) setValue("slug", slugify(e.target.value));
    },
  });
  const slugField = register("slug");

  const submit = handleSubmit((v) =>
    onSubmit({
      kind,
      title: v.title.trim(),
      slug: v.slug.trim(),
      excerpt: v.excerpt.trim(),
      body: v.body.trim(),
      status: v.published ? "published" : "draft",
      coverImage: v.coverImage.trim() || null,
      tags: v.tags.split(",").map((t) => t.trim()).filter(Boolean),
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {locked ? (
        <p role="status" className="rounded-lg border bg-surface-muted p-3 text-sm">
          This {noun} is published. Only an Admin can edit published content.
        </p>
      ) : null}

      <fieldset disabled={locked} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Content</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <FormField id="ct-title" label="Title" required error={errors.title?.message}>
              <Input
                id="ct-title"
                invalid={!!errors.title}
                aria-describedby={errors.title ? "ct-title-error" : undefined}
                {...titleField}
              />
            </FormField>
            <FormField
              id="ct-slug"
              label="Slug"
              required
              hint="Lowercase letters, numbers and hyphens. It follows the title until you edit it."
              error={errors.slug?.message}
            >
              <Input
                id="ct-slug"
                invalid={!!errors.slug}
                aria-describedby={errors.slug ? "ct-slug-error" : undefined}
                {...slugField}
                onChange={(e) => {
                  slugEdited.current = true;
                  slugField.onChange(e);
                }}
              />
            </FormField>
            <FormField id="ct-excerpt" label="Excerpt" hint="A short summary, up to 200 characters." error={errors.excerpt?.message}>
              <Textarea id="ct-excerpt" rows={2} {...register("excerpt")} />
            </FormField>
            <FormField id="ct-body" label="Body" error={errors.body?.message}>
              <Textarea id="ct-body" rows={12} {...register("body")} />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField id="ct-tags" label="Tags" hint="Separate with commas. Up to 10." error={errors.tags?.message}>
              <Input id="ct-tags" placeholder="temples, planning" {...register("tags")} />
            </FormField>
            <FormField id="ct-cover" label="Cover image link" error={errors.coverImage?.message}>
              <Input
                id="ct-cover"
                placeholder="https://example.com/photo.jpg"
                invalid={!!errors.coverImage}
                aria-describedby={errors.coverImage ? "ct-cover-error" : undefined}
                {...register("coverImage")}
              />
            </FormField>
            <label className="flex items-center justify-between gap-4 text-sm sm:col-span-2">
              <span>
                Published
                <span className="block text-xs text-foreground-muted">
                  {canPublish
                    ? `Turn off to keep this ${noun} as a draft.`
                    : `Only an Admin can publish. Your changes are saved as a draft.`}
                </span>
              </span>
              <Controller
                name="published"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={!canPublish}
                    aria-label="Published"
                  />
                )}
              />
            </label>
          </CardContent>
        </Card>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={isSubmitting} disabled={locked}>
          {mode === "create" ? `Create ${noun}` : "Save changes"}
        </Button>
        <Button asChild variant="ghost">
          <Link to={cancelTo}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}