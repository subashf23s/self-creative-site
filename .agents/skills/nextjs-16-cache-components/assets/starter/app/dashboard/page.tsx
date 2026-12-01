import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/dal";
import { getNotes } from "@/lib/data";
import { ListSkeleton } from "@/components/skeletons";
import { NoteForm } from "./note-form";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-2 h-6 w-48 animate-pulse rounded bg-muted" aria-hidden />}>
        <Greeting />
      </Suspense>

      <h2 className="mt-10 text-xl font-semibold">Your notes</h2>
      <div className="mt-4">
        <NoteForm />
      </div>
      {/* Independent boundary: a slow notes API never delays the greeting */}
      <div className="mt-6">
        <Suspense fallback={<ListSkeleton />}>
          <Notes />
        </Suspense>
      </div>
    </>
  );
}

async function Greeting() {
  const user = await getCurrentUser();
  return <p className="mt-2 text-muted-foreground">Welcome back, {user.name}.</p>;
}

async function Notes() {
  const notes = await getNotes();
  if (notes.length === 0) return <p className="text-muted-foreground">No notes yet.</p>;
  return (
    <ul className="space-y-3">
      {notes.map((n) => (
        <li key={n.id} className="rounded-lg border border-border p-4">
          {n.text}
        </li>
      ))}
    </ul>
  );
}
