/** A failure message pinned to the bottom of the screen, for controls with no room of their own. */
export function ErrorToast({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="card fixed inset-x-4 bottom-4 z-30 mx-auto max-w-sm p-4 text-danger shadow-xl">
      {message}
    </p>
  );
}
