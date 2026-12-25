"use client";

import { useEffect, useId } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileTextIcon } from "lucide-react";

import {
  ResponsiveModal,
  ResponsiveModalActions,
} from "@/components/responsive-modal";

import { SaveButton } from "@/components/global/save-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RichTextEditor } from "@/components/editor";

// --------- SCHEMA ---------

export const createArticleSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  content: z.string().min(1, "Content is required."),
  isActive: z.boolean(),
});

export type CreateArticleFormValues = z.infer<typeof createArticleSchema>;

const defaultValues: CreateArticleFormValues = {
  title: "",
  content: "",
  isActive: true,
};

// --------- PROPS ---------

type CreateArticleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending?: boolean;
  onSubmit: (values: CreateArticleFormValues) => void;
};

// --------- COMPONENT ---------

export function CreateArticleDialog({
  open,
  onOpenChange,
  pending = false,
  onSubmit,
}: CreateArticleDialogProps) {
  const formId = useId();

  const form = useForm<CreateArticleFormValues>({
    resolver: zodResolver(createArticleSchema),
    defaultValues,
  });

  // Reset form whenever dialog opens
  useEffect(() => {
    if (open) {
      form.reset(defaultValues);
    }
  }, [open, form]);

  const handleSubmit = (values: CreateArticleFormValues) => {
    onSubmit(values);
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Create article"
      description="Create a new article and manage its publication status."
      footer={
        <ResponsiveModalActions>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <SaveButton
            form={formId}
            isPending={pending}
            loadingText="Creating..."
          >
            Create article
          </SaveButton>
        </ResponsiveModalActions>
      }
    >
      <form
        id={formId}
        onSubmit={form.handleSubmit(handleSubmit)}
        className="grid gap-5"
      >
        {/* Title */}
        <div className="grid gap-2">
          <Label htmlFor="article-title">Title</Label>

          <Input
            id="article-title"
            placeholder="Enter article title..."
            disabled={pending}
            {...form.register("title")}
          />

          {form.formState.errors.title && (
            <p className="text-sm text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="grid gap-2">
          {/* <Label htmlFor="article-content">Content</Label>

          <Textarea
            id="article-content"
            placeholder="Write your article content..."
            rows={7}
            disabled={pending}
            className="resize-y"
            {...form.register("content")}
          /> */}

          <Label htmlFor="article-content-editor">Content</Label>
          <Controller
            control={form.control}
            name="content"
            render={({ field }) => (
              <RichTextEditor
                id="article-content-editor"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Write the article body…"
                minHeight="16rem"
                aria-invalid={Boolean(form.formState.errors.content)}
                disabled={pending}
              />
            )}
          />

          {form.formState.errors.content && (
            <p className="text-sm text-destructive">
              {form.formState.errors.content.message}
            </p>
          )}
        </div>

        {/* Active Status */}
        <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileTextIcon className="size-5" />
            </div>

            <div className="space-y-1">
              <Label htmlFor="article-is-active">Active article</Label>

              <p className="text-xs text-muted-foreground">
                Enable or disable this article.
              </p>
            </div>
          </div>

          <Controller
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <Switch
                id="article-is-active"
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={pending}
              />
            )}
          />
        </div>
      </form>
    </ResponsiveModal>
  );
}
