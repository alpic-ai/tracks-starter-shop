export type FormState<Field extends string = string> = {
  errors?: Partial<Record<Field | "form", string[]>>;
  values?: Partial<Record<Field, string>>;
};

export function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}
