/** Three stacked releases, newest in front. The same shape as `app/icon.svg`. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="6 6 20 20" width="24" height="24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="10" y="6" width="12" height="4" rx="1.5" opacity=".5" />
      <rect x="8" y="12" width="16" height="4" rx="1.5" opacity=".75" />
      <rect x="6" y="18" width="20" height="8" rx="2" />
    </svg>
  );
}
