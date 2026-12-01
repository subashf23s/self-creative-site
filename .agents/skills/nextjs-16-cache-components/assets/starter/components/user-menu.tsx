import Link from "next/link";
import { getOptionalUser } from "@/lib/dal";
import { logout } from "@/actions/auth";

/**
 * Reads the session, so it is runtime data: render it inside <Suspense fallback={<UserMenuSkeleton />}>
 * and the rest of the header stays in the static shell.
 */
export async function UserMenu() {
  const user = await getOptionalUser();

  if (!user) {
    return (
      <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium hover:underline">
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <Link href="/dashboard" className="font-medium hover:underline">
        {user.name}
      </Link>
      <form action={logout}>
        <button type="submit" className="rounded-md border border-border px-3 py-1.5 hover:bg-muted">
          Sign out
        </button>
      </form>
    </div>
  );
}
