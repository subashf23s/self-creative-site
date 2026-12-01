import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdminSessionForRender } from "@/lib/auth";
import { getAdminPage, getAdminSettings } from "@/lib/cms-client";
import { PageBuilderClient } from "./PageBuilderClient";

type Props = {
  params: Promise<{ slug: string }>;
};

async function AdminPageBuilderContent({
  params,
}: Props) {
  const session = await requireAdminSessionForRender();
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

export default function AdminPageBuilderRoute({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-sm text-ink-soft">
          Loading page builder...
        </div>
      }
    >
      <AdminPageBuilderContent params={params} />
    </Suspense>
  );
}
