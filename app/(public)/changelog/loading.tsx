export default function Loading() {
  return (
    <div role="status" className="grid gap-8 motion-safe:animate-pulse">
      <span className="sr-only">Loading updates</span>
      <div className="h-11 w-56 rounded-lg bg-surface-2" />
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-40 rounded-2xl bg-surface-2 md:ml-40" />
      ))}
    </div>
  );
}
