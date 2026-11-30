import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { getAdminPage, getAdminSettings } from "@/lib/cms-client";
import { PageBuilderClient } from "./PageBuilderClient";

export default async function AdminPageBuilderRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await requireAdminSession();
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const [page, settings] = await Promise.all([
    getAdminPage(decodedSlug, session.accessToken),
    getAdminSettings(session.accessToken),
  ]);

  if (!page) notFound();

  return (
    <PageBuilderClient
      initialPage={page}
      accentColor={settings.accentColor}
    />
  );
}
