import * as z from "zod";

export const LoginSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }).trim(),
  password: z.string().min(8, { error: "Password must be at least 8 characters." }).max(200),
});

export const NoteSchema = z.object({
  text: z.string().trim().min(1, { error: "Write something first." }).max(500),
});

/** Shape returned by Server Actions that validate input. Expected errors are values, not exceptions. */
export type FormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
    }
  | undefined;
