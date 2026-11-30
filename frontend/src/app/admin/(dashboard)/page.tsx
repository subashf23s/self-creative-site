import { requireAdminSession } from "@/lib/auth";
import { listAdminPages } from "@/lib/cms-client";
import { PagesDashboardClient } from "./PagesDashboardClient";

export default async function AdminPagesDashboard() {
  const session = await requireAdminSession();
  const pages = await listAdminPages(session.accessToken);

  return <PagesDashboardClient initialPages={pages} />;
}
