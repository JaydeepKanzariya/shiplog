import type { PostType } from "@/generated/prisma/enums";
import { POST_TYPE_LABELS } from "@/lib/constants";

const styles: Record<PostType, { label: string; className: string }> = {
  FEATURE: { label: POST_TYPE_LABELS.FEATURE, className: "bg-accent-soft text-accent" },
  IMPROVEMENT: { label: POST_TYPE_LABELS.IMPROVEMENT, className: "bg-success-soft text-success" },
  FIX: { label: POST_TYPE_LABELS.FIX, className: "bg-warning-soft text-warning" },
  ANNOUNCEMENT: { label: POST_TYPE_LABELS.ANNOUNCEMENT, className: "bg-surface-2 text-text" },
};

export function PostTypeBadge({ type }: { type: PostType }) {
  const { label, className } = styles[type];
  return <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${className}`}>{label}</span>;
}
