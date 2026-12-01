import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPublicPage, getPublicSettings } from "@/lib/cms-client";

type Props = {
  params: Promise<{ slug: string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const normalized = slug.join("/").toLowerCase();
  const page = await getPublicPage(normalized);
  if (!page) return { title: "Page Not Found" };
  return {
    title: page.seo.metaTitle || page.title,
    description: page.seo.metaDescription,
  };
}

async function DynamicPageContent({ slug }: { slug: string }) {
  const [page, settings] = await Promise.all([
    getPublicPage(slug),
    getPublicSettings(),
  ]);

  if (!page) notFound();

  return (
    <SectionRenderer
      sections={page.sections}
      accentColor={settings.accentColor}
    />
  );
}

export default async function DynamicPage({ params }: Props) {
  const { slug } = await params;
  const normalized = slug.join("/").toLowerCase();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="h-10 w-1/2 animate-pulse rounded-xl bg-surface-muted" />
          <div className="mt-4 h-6 w-2/3 animate-pulse rounded-xl bg-surface-muted" />
        </div>
      }
    >
      <DynamicPageContent slug={normalized} />
    </Suspense>
  );
}
