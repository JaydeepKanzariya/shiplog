import { created, ok, queryParams, route } from "@/lib/api-response";
import { createFeedback, listFeedback } from "@/lib/data/feedback";
import { revalidateFeedbackPaths } from "@/lib/revalidate";
import { feedbackQuerySchema, feedbackSchema } from "@/lib/validations";

export const GET = route(async (request) =>
  ok(await listFeedback(feedbackQuerySchema.parse(queryParams(request)))),
);

export const POST = route(async (request) => {
  const feedback = await createFeedback(feedbackSchema.parse(await request.json()));
  revalidateFeedbackPaths(feedback);
  return created(feedback, "Feedback submitted");
});
