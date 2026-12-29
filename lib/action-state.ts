/** What every Server Action returns. `values` refills a form that failed, because React clears it. */
export type ActionState = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialActionState: ActionState = { success: false, message: "" };
