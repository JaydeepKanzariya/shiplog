// Only the list pages: in the dashboard folder this would also wrap the edit page, and its 404 would become a 200.
export default function Loading() {
  return (
    <div role="status" className="grid gap-4 motion-safe:animate-pulse">
      <span className="sr-only">Loading</span>
      <div className="h-11 w-48 rounded-lg bg-surface-2" />
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-28 rounded-2xl bg-surface-2" />
      ))}
    </div>
  );
}
