"use server";

import { z } from "zod";
import { actionError } from "@/lib/action-error";
import type { ActionState } from "@/lib/action-state";
import { POST_STATUSES } from "@/lib/constants";
import { deletePost, setPostStatus } from "@/lib/data/posts";
import { revalidatePostPaths } from "@/lib/revalidate";
import { idSchema } from "@/lib/validations";
import type { PostStatus } from "@/generated/prisma/enums";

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
