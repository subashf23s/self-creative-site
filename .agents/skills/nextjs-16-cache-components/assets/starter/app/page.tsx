import type { Metadata } from "next";
import Link from "next/link";
import { SITE, absoluteUrl } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name}: fast, accessible and SEO-ready` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

// Fully static: it lands in the prerendered shell and is served from the CDN.
export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: absoluteUrl("/"),
        }}
      />
      <h1 className="text-4xl font-bold tracking-tight">{SITE.name}</h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">{SITE.description}</p>
      <Link
        href="/dashboard"
        className="mt-8 inline-block rounded-md bg-foreground px-5 py-3 font-medium text-background"
      >
        Open dashboard
      </Link>
    </>
  );
}
