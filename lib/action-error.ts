import type { ActionState } from "./action-state";
import { describeError } from "./errors";

/** Kept out of action-state.ts because Client Components import that file, and this one needs Prisma. */
export function actionError(error: unknown, formData?: FormData): ActionState {
  const { message, details } = describeError(error);
  const state: ActionState = { success: false, message };

  if (details) {
    state.message = "Check the highlighted fields";
    state.errors = {};
    for (const { field, message } of details) state.errors[field] ??= message;
  }
  if (formData) {
    const text = [...formData].filter((entry): entry is [string, string] => typeof entry[1] === "string");
    state.values = Object.fromEntries(text.filter(([name]) => !name.startsWith("$")));
  }
  return state;
}
