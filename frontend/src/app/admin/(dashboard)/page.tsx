import { Suspense } from "react";
import { requireAdminSessionForRender } from "@/lib/auth";
import { listAdminPages } from "@/lib/cms-client";
import { PagesDashboardClient } from "./PagesDashboardClient";

export default function AdminPagesDashboardRoute() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-sm text-ink-soft">
          Loading pages...
        </div>
      }
    >
      <AdminPagesDashboardContent />
    </Suspense>
  );
}

async function AdminPagesDashboardContent() {
  const session = await requireAdminSessionForRender();
  const pages = await listAdminPages(session.accessToken);

  return <PagesDashboardClient initialPages={pages} />;
}
