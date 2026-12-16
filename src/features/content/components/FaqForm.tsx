import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input/Input";
import { Select } from "@/components/ui/select/Select";
import { Switch } from "@/components/ui/switch/Switch";
import { Textarea } from "@/components/ui/textarea/Textarea";
import type { Faq, FaqGroup, FaqInput } from "@/types/content";

const schema = z.object({
  groupId: z.string().min(1, "Choose a group"),
  question: z.string().trim().min(5, "Write the question (at least 5 characters)").max(200, "Keep it under 200 characters"),
  answer: z.string().trim().min(10, "Write an answer (at least 10 characters)").max(2000, "Keep it under 2000 characters"),
  published: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  groups: FaqGroup[];
  initial?: Faq;
  defaultGroupId: string;
  canPublish: boolean;
  isSubmitting: boolean;
  onSubmit: (input: FaqInput) => void;
  onCancel: () => void;
}

export function FaqForm({ groups, initial, defaultGroupId, canPublish, isSubmitting, onSubmit, onCancel }: Props) {
  const locked = !canPublish && !!initial?.published;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      groupId: initial?.groupId ?? defaultGroupId,
      question: initial?.question ?? "",
      answer: initial?.answer ?? "",
      published: initial?.published ?? false,
    },
  });

  const submit = handleSubmit((v) =>
    onSubmit({ groupId: v.groupId, question: v.question.trim(), answer: v.answer.trim(), published: v.published }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border-t bg-surface-muted p-4">
      <h4 className="font-semibold">{initial ? "Edit question" : "New question"}</h4>
      {locked ? (
        <p role="status" className="text-sm">
          This question is published. Only an Admin can edit published questions.
        </p>
      ) : null}

      <fieldset disabled={locked} className="grid gap-4">
        <FormField id="fq-group" label="Group" required error={errors.groupId?.message}>
          <Controller
            name="groupId"
            control={control}
            render={({ field }) => (
              <Select
                id="fq-group"
                value={field.value}
                onValueChange={field.onChange}
                options={groups.map((g) => ({ value: g.id, label: g.name }))}
              />
            )}
          />
        </FormField>
        <FormField id="fq-question" label="Question" required error={errors.question?.message}>
          <Input
            id="fq-question"
            invalid={!!errors.question}
            aria-describedby={errors.question ? "fq-question-error" : undefined}
            {...register("question")}
          />
        </FormField>
        <FormField id="fq-answer" label="Answer" required error={errors.answer?.message}>
          <Textarea id="fq-answer" rows={4} {...register("answer")} />
        </FormField>
        <label className="flex items-center justify-between gap-4 text-sm">
          <span>
            Published
            <span className="block text-xs text-foreground-muted">
              {canPublish ? "Turn off to keep this question as a draft." : "Only an Admin can publish. It is saved as a draft."}
            </span>
          </span>
          <Controller
            name="published"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} disabled={!canPublish} aria-label="Published" />
            )}
          />
        </label>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={isSubmitting} disabled={locked}>
          {initial ? "Save changes" : "Add question"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}