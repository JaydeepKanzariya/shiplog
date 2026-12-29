import { unstable_rethrow } from "next/navigation";
import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";

type FormAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

const noSubscription = () => () => {};

/** useActionState for a form: keeps typed text when the connection drops, and focuses the first bad field. */
export function useSafeAction(serverAction: FormAction, offlineMessage: string) {
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);

  /** A lost connection rejects the call. Caught here, so the error page doesn't replace the form. */
  async function safeAction(previous: ActionState, formData: FormData) {
    try {
      return await serverAction(previous, formData);
    } catch (error) {
      unstable_rethrow(error); // redirect() also arrives as a rejection
      return { success: false, message: offlineMessage, values: Object.fromEntries(formData) as Record<string, string> };
    }
  }

  // The server renders the Server Action itself, so the form still works before JavaScript loads.
  const [state, action] = useActionState(hydrated ? safeAction : serverAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  return { state, action, formRef };
}
