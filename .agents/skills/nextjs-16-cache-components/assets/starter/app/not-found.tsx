import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">The page you are looking for does not exist or has moved.</p>
      <Link href="/" className="mt-6 inline-block rounded-md bg-foreground px-5 py-2.5 font-medium text-background">
        Back to home
      </Link>
    </div>
  );
}
