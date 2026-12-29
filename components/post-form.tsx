"use client";

import Link from "next/link";
import { createPostAction, updatePostAction } from "@/actions/post.actions";
import type { PostStatus, PostType } from "@/generated/prisma/enums";
import { POST_STATUSES, POST_STATUS_LABELS, POST_TYPES, POST_TYPE_LABELS } from "@/lib/constants";
import { FormField } from "./form-field";
import { SelectField } from "./select-field";
import { SubmitButton } from "./submit-button";
import { useSafeAction } from "./use-safe-action";

type Post = {
  id: string;
  updatedAt: string;
  title: string;
  summary: string;
  content: string;
  type: PostType;
  version: string | null;
  status: PostStatus;
  product: { name: string };
};

/** Creates a post, or edits `post` when one is given. */
export function PostForm({ products = [], post }: { products?: { id: string; name: string }[]; post?: Post }) {
  const { state, action, formRef } = useSafeAction(
    post ? updatePostAction : createPostAction,
    "The post wasn’t saved. Check your connection, then try again.",
  );

  /** React resets a form after its action, and a select only follows a new default if it is remounted. */
  function select(name: string, fallback: string) {
    const value = state.values?.[name] ?? fallback;
    return { key: `${name}:${value}`, name, defaultValue: value, error: state.errors?.[name] };
  }

  return (
    <form ref={formRef} action={action} className="grid max-w-2xl gap-5">
      {post ? (
        <>
          <input type="hidden" name="id" value={post.id} />
          <input type="hidden" name="updatedAt" value={state.values?.updatedAt ?? post.updatedAt} />
          <p>
            <span className="block font-medium">Product</span>
            <span className="text-muted wrap-anywhere">{post.product.name}</span>
          </p>
        </>
      ) : (
        <SelectField
          {...select("productId", "")}
          label="Product"
          placeholder="Choose a product"
          options={products.map(({ id, name }) => ({ value: id, label: name }))}
        />
      )}
      <FormField name="title" label="Title" state={state} maxLength={120} defaultValue={post?.title} />
      <FormField name="summary" label="Summary (one line)" state={state} maxLength={200} defaultValue={post?.summary} />
      <FormField name="content" label="Content" state={state} maxLength={20000} rows={10} defaultValue={post?.content} />
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          {...select("type", post?.type ?? "FEATURE")}
          label="Type"
          options={POST_TYPES.map((value) => ({ value, label: POST_TYPE_LABELS[value] }))}
        />
        <SelectField
          {...select("status", post?.status ?? "DRAFT")}
          label="Status"
          options={POST_STATUSES.map((value) => ({ value, label: POST_STATUS_LABELS[value] }))}
        />
        <FormField
          name="version"
          label="Version (optional)"
          state={state}
          maxLength={30}
          required={false}
          defaultValue={post?.version ?? ""}
          placeholder="v2.3.0"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pendingLabel="Saving…">{post ? "Save changes" : "Create post"}</SubmitButton>
        <Link href="/dashboard/posts" className="flex min-h-11 items-center underline underline-offset-4">
          Cancel
        </Link>
      </div>
      <p role="status" className="min-h-6 text-danger">
        {state.message}
      </p>
    </form>
  );
}
