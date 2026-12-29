import type { FeedbackStatus } from "@/generated/prisma/enums";
import { FEEDBACK_STATUS_LABELS } from "@/lib/constants";

const styles: Record<FeedbackStatus, string> = {
  OPEN: "bg-surface-2 text-muted",
  PLANNED: "bg-accent-soft text-accent",
  IN_PROGRESS: "bg-warning-soft text-warning",
  SHIPPED: "bg-success-soft text-success",
  CLOSED: "bg-surface-2 text-muted",
};

export function FeedbackStatusBadge({ status }: { status: FeedbackStatus }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-medium ${styles[status]}`}>
      {FEEDBACK_STATUS_LABELS[status]}
    </span>
  );
}
