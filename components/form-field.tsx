import type { ActionState } from "@/lib/action-state";

type Props = {
  name: string;
  label: string;
  state: ActionState;
  maxLength: number;
  rows?: number;
  placeholder?: string;
  autoComplete?: string;
  type?: "text" | "url";
  required?: boolean;
  defaultValue?: string;
};

/** A labelled text field with its error. Pass `rows` to get a textarea. */
export function FormField({ name, label, state, rows, type = "text", required = true, defaultValue = "", ...input }: Props) {
  const error = state.errors?.[name];
  const props = {
    ...input,
    id: name,
    name,
    required,
    defaultValue: state.values?.[name] ?? defaultValue,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
    className:
      "min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 placeholder:text-muted aria-invalid:border-danger",
  };

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-medium">
        {label}
      </label>
      {rows ? <textarea {...props} rows={rows} /> : <input {...props} type={type} />}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
