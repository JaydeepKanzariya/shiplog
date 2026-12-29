import type { PostType } from "@/generated/prisma/enums";

const styles: Record<PostType, { label: string; className: string }> = {
  FEATURE: { label: "Feature", className: "bg-accent-soft text-accent" },
  IMPROVEMENT: { label: "Improvement", className: "bg-success-soft text-success" },
  FIX: { label: "Fix", className: "bg-warning-soft text-warning" },
  ANNOUNCEMENT: { label: "Announcement", className: "bg-surface-2 text-text" },
};

export function PostTypeBadge({ type }: { type: PostType }) {
  const { label, className } = styles[type];
  return <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${className}`}>{label}</span>;
}
