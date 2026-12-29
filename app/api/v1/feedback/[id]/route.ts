import { ok, route } from "@/lib/api-response";
import { deleteFeedback, updateFeedbackStatus } from "@/lib/data/feedback";
import { revalidateFeedbackPaths } from "@/lib/revalidate";
import { feedbackStatusSchema } from "@/lib/validations";

type Context = RouteContext<"/api/v1/feedback/[id]">;

export const PATCH = route<Context>(async (request, { params }) => {
  const { status } = feedbackStatusSchema.parse(await request.json());
  const feedback = await updateFeedbackStatus((await params).id, status);
  revalidateFeedbackPaths(feedback);
  return ok(feedback, "Status updated");
});

export const DELETE = route<Context>(async (_request, { params }) => {
  const feedback = await deleteFeedback((await params).id);
  revalidateFeedbackPaths(feedback);
  return ok({ id: feedback.id }, "Feedback deleted");
});
