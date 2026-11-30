import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import { getPublicPage, getPublicSettings } from "@/lib/cms-client";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage("home");
  if (!page) return { title: "Home" };
  return {
    title: page.seo.metaTitle || page.title,
    description: page.seo.metaDescription,
  };
}

export default async function HomePage() {
  const [page, settings] = await Promise.all([
    getPublicPage("home"),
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
