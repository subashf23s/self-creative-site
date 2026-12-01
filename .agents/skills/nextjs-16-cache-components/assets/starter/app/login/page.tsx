import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";
import { safeRedirectPath } from "@/lib/redirect";

// Login pages should not be indexed.
export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

// `searchParams` is runtime data, so it is read inside a Suspense boundary and the heading above it
// stays in the static shell.
export default function LoginPage(props: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <Suspense fallback={<div aria-hidden className="h-64 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={safeRedirectPath(Array.isArray(next) ? next[0] : next)} />;
}
