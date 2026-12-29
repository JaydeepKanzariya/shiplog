"use server";

import { actionError } from "@/lib/action-error";
import type { ActionState } from "@/lib/action-state";
import { FEEDBACK_STATUS_LABELS } from "@/lib/constants";
import { createFeedback, toggleUpvote, updateFeedbackStatus } from "@/lib/data/feedback";
import { revalidateFeedbackPaths } from "@/lib/revalidate";
import { feedbackSchema, feedbackStatusSchema, idSchema } from "@/lib/validations";
import { getOrCreateVoterId } from "@/lib/voter";
import type { FeedbackStatus } from "@/generated/prisma/enums";

// Takes the product from a hidden field, not .bind(): a bound action in useActionState never answers
// a form posted without JavaScript.
export async function submitFeedbackAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const input = feedbackSchema.parse(Object.fromEntries(formData));
    revalidateFeedbackPaths(await createFeedback(input));
    return { success: true, message: "Request sent. It’s on the board now." };
  } catch (error) {
    return actionError(error, formData);
  }
}

/** The first vote also creates the visitor's cookie, which only an action may set. */
export async function toggleUpvoteAction(feedbackId: string): Promise<ActionState> {
  try {
    const id = idSchema.parse(feedbackId);
    const { feedback, voted } = await toggleUpvote(id, await getOrCreateVoterId());
    revalidateFeedbackPaths(feedback);
    return { success: true, message: voted ? "Vote added" : "Vote removed" };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateFeedbackStatusAction(feedbackId: string, status: FeedbackStatus): Promise<ActionState> {
  try {
    const input = feedbackStatusSchema.parse({ status });
    const feedback = await updateFeedbackStatus(idSchema.parse(feedbackId), input.status);
    revalidateFeedbackPaths(feedback);
    return { success: true, message: `Moved “${feedback.title}” to ${FEEDBACK_STATUS_LABELS[input.status]}` };
  } catch (error) {
    return actionError(error);
  }
}
