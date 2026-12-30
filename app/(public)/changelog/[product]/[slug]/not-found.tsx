import { ButtonLink } from "@/components/button-link";
import { EmptyState } from "@/components/empty-state";

export default function PostNotFound() {
  return (
    <EmptyState title="This update isn’t available" heading="h1">
      <p className="mb-5">It may have been removed, or it isn’t published yet.</p>
      <ButtonLink href="/changelog">See all updates</ButtonLink>
    </EmptyState>
  );
}
