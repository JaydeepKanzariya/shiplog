"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { actionError } from "@/lib/action-error";
import type { ActionState } from "@/lib/action-state";
import { POST_STATUSES } from "@/lib/constants";
import { createPost, deletePost, getPostById, replacePost, setPostStatus } from "@/lib/data/posts";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { revalidatePostPaths } from "@/lib/revalidate";
import { idSchema, postReplaceSchema, postSchema } from "@/lib/validations";
import type { PostStatus } from "@/generated/prisma/enums";

// redirect() works by throwing, so it stays outside the try blocks.
export async function createPostAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    revalidatePostPaths(await createPost(postSchema.parse(Object.fromEntries(formData))));
  } catch (error) {
    return actionError(error, formData);
  }
  redirect("/dashboard/posts");
}

/** The id comes from a hidden field, not .bind(), so the form also works without JavaScript. */
export async function updatePostAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = idSchema.parse(formData.get("id"));
    const input = postReplaceSchema.parse(Object.fromEntries(formData));
    const current = await getPostById(id);
    if (!current) throw new NotFoundError("Post not found");
    // Saving an old copy would undo whatever changed since, including a publish.
    if (current.updatedAt.toISOString() !== formData.get("updatedAt")) {
      throw new ConflictError("This post changed after you opened it. Copy your text, then reload the page.");
    }
    revalidatePostPaths(await replacePost(id, input));
  } catch (error) {
    return actionError(error, formData);
  }
  redirect("/dashboard/posts");
}

/** Takes the status wanted rather than flipping it, so an old tab or a repeat click can't undo a publish. */
export async function togglePublishAction(postId: string, status: PostStatus): Promise<ActionState> {
  try {
    const post = await setPostStatus(idSchema.parse(postId), z.enum(POST_STATUSES).parse(status));
    revalidatePostPaths(post);
    return { success: true, message: status === "PUBLISHED" ? "Post published" : "Post moved to drafts" };
  } catch (error) {
    return actionError(error);
  }
}

export async function deletePostAction(postId: string): Promise<ActionState> {
  try {
    revalidatePostPaths(await deletePost(idSchema.parse(postId)));
    return { success: true, message: "Post deleted" };
  } catch (error) {
    return actionError(error);
  }
}
