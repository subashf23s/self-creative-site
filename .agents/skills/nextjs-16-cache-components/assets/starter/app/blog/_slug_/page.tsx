import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllPosts, getPost } from "@/lib/data";
import { absoluteUrl, SITE } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";

/**
 * With Cache Components, a dynamic segment must either provide generateStaticParams (so the shell is
 * prerendered at build time) or read params inside <Suspense>. Here the post is public and cached, so
 * we prerender known slugs; unknown slugs render on demand and are then cached too.
 */
export async function generateStaticParams() {
  const posts = await getAllPosts();
  // An empty array fails the build with Cache Components, so keep at least one real entry.
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", title: post.title, description: post.summary, url, publishedTime: post.publishedAt, modifiedTime: post.updatedAt },
    twitter: { title: post.title, description: post.summary },
  };
}

export default function PostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<p className="animate-pulse text-muted-foreground">Loading article...</p>}>
      <PostContent params={props.params} />
    </Suspense>
  );
}

async function PostContent({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound(); // real 404 status, rendered with app/not-found.tsx

  return (
    <article className="prose-lg max-w-prose">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.summary,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          publisher: { "@type": "Organization", name: SITE.name },
        }}
      />
      <h1 className="text-4xl font-bold tracking-tight">{post.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <time dateTime={post.publishedAt}>{post.publishedAt.slice(0, 10)}</time>
      </p>
      <div className="mt-8 whitespace-pre-line leading-relaxed">{post.body}</div>
    </article>
  );
}
