"use client";

import { useActionState } from "react";
import { addNote } from "@/actions/notes";

export function NoteForm() {
  const [state, action, pending] = useActionState(addNote, undefined);
  const error = state?.errors?.text?.[0];

  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <label htmlFor="text" className="sr-only">
          New note
        </label>
        <input
          id="text"
          name="text"
          type="text"
          maxLength={500}
          placeholder="Write a note"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "text-error" : undefined}
          className="h-11 w-full rounded-md border border-border bg-background px-3"
        />
        {error ? (
          <p id="text-error" className="mt-1 text-sm text-danger">
            {error}
          </p>
        ) : null}
      </div>
      <button type="submit" disabled={pending} className="h-11 rounded-md bg-foreground px-5 font-medium text-background disabled:opacity-60">
        {pending ? "Saving…" : "Add"}
      </button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground sm:self-center">
        {state?.message}
      </p>
    </form>
  );
}
