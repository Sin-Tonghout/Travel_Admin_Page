import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input/Input";
import { Switch } from "@/components/ui/switch/Switch";
import type { Banner, BannerInput } from "@/types/content";

const IMAGE = /^(https?:\/\/|data:image\/)\S+$/;
const LINK = /^(\/\S*|https?:\/\/\S+)$/;

const schema = z
  .object({
    title: z.string().trim().min(3, "Enter a title (at least 3 characters)"),
    imageUrl: z.string().trim().refine((v) => IMAGE.test(v), "Add an image link starting with http:// or https://"),
    linkUrl: z.string().trim().refine((v) => LINK.test(v), "Start with / for a page on your site, or http(s)://"),
    startDate: z.string(),
    endDate: z.string(),
    live: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.endDate && v.endDate < v.startDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "The end date can't be before the start date" });
    }
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  initial?: Banner;
  canPublish: boolean;
  isSubmitting: boolean;
  onSubmit: (input: BannerInput) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

export function BannerForm({ initial, canPublish, isSubmitting, onSubmit, onCancel, onDelete }: Props) {
  const locked = !canPublish && !!initial && !initial.paused;
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? "",
      imageUrl: initial?.imageUrl ?? "",
      linkUrl: initial?.linkUrl ?? "",
      startDate: initial?.startDate ?? "",
      endDate: initial?.endDate ?? "",
      live: initial ? !initial.paused : canPublish,
    },
  });

  const imageUrl = watch("imageUrl").trim();

  const submit = handleSubmit((v) =>
    onSubmit({
      title: v.title.trim(),
      imageUrl: v.imageUrl.trim(),
      linkUrl: v.linkUrl.trim(),
      startDate: v.startDate || null,
      endDate: v.endDate || null,
      paused: !v.live,
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-lg border bg-surface p-4">
      <h3 className="font-semibold">{initial ? "Edit banner" : "New banner"}</h3>

      {locked ? (
        <p role="status" className="rounded-lg border bg-surface-muted p-3 text-sm">
          This banner is live. Only an Admin can edit a live banner.
        </p>
      ) : null}

      <fieldset disabled={locked} className="grid gap-4 sm:grid-cols-2">
        <FormField id="bn-title" label="Title" required error={errors.title?.message}>
          <Input id="bn-title" invalid={!!errors.title} aria-describedby={errors.title ? "bn-title-error" : undefined} {...register("title")} />
        </FormField>
        <FormField id="bn-link" label="Link" required hint="A page like /tours or a full web address." error={errors.linkUrl?.message}>
          <Input id="bn-link" invalid={!!errors.linkUrl} aria-describedby={errors.linkUrl ? "bn-link-error" : undefined} {...register("linkUrl")} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField id="bn-image" label="Image link" required error={errors.imageUrl?.message}>
            <Input
              id="bn-image"
              placeholder="https://example.com/banner.jpg"
              invalid={!!errors.imageUrl}
              aria-describedby={errors.imageUrl ? "bn-image-error" : undefined}
              {...register("imageUrl")}
            />
          </FormField>
          {IMAGE.test(imageUrl) ? (
            <img src={imageUrl} alt="Banner preview" className="mt-2 aspect-[3/1] w-full max-w-md rounded-md border object-cover" />
          ) : null}
        </div>
        <FormField id="bn-start" label="Starts" hint="Leave empty to start right away." error={errors.startDate?.message}>
          <Input id="bn-start" type="date" {...register("startDate")} />
        </FormField>
        <FormField id="bn-end" label="Ends" hint="Leave empty to run until paused." error={errors.endDate?.message}>
          <Input id="bn-end" type="date" invalid={!!errors.endDate} aria-describedby={errors.endDate ? "bn-end-error" : undefined} {...register("endDate")} />
        </FormField>
        <label className="flex items-center justify-between gap-4 text-sm sm:col-span-2">
          <span>
            Live
            <span className="block text-xs text-foreground-muted">
              {canPublish ? "Turn off to keep this banner paused." : "Only an Admin can make a banner live. It is saved as paused."}
            </span>
          </span>
          <Controller
            name="live"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} disabled={!canPublish} aria-label="Live" />
            )}
          />
        </label>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" loading={isSubmitting} disabled={locked}>
          {initial ? "Save changes" : "Create banner"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        {onDelete ? (
          <Button type="button" variant="destructive" className="ml-auto" onClick={onDelete}>
            Delete
          </Button>
        ) : null}
      </div>
    </form>
  );
}