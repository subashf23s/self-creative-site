import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdminSessionForRender } from "@/lib/auth";

async function ProtectedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSessionForRender();

  return (
    <div className="flex min-h-screen flex-col bg-paper lg:flex-row">
      <AdminSidebar email={session.email} />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-ink-soft">
          Loading admin workspace...
        </div>
      }
    >
      <ProtectedAdminShell>{children}</ProtectedAdminShell>
    </Suspense>
  );
}
