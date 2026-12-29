export default function Loading() {
  return (
    <div role="status" className="grid gap-4 motion-safe:animate-pulse">
      <span className="sr-only">Loading requests</span>
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-36 rounded-2xl bg-surface-2" />
      ))}
    </div>
  );
}
