import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

import TableOfContents from "@/components/TableOfContents";
import ShareButtons from "@/components/ShareButtons";
import MarkdownContent from "@/components/MarkdownContent";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ChevronRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await prisma.blog.findUnique({ where: { slug } });

  if (!blog) {
    return { title: "Post Not Found" };
  }

  return {
    title: `${blog.title} | JUMTC Blog`,
    description: blog.excerpt,
  };
}

// Extract headings from HTML string (for blogs stored as HTML)
function extractHtmlHeadings(content: string) {
  const regex = /<h([2-3])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h\1>/g;
  const headings: { level: number; id: string; text: string }[] = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    headings.push({
      level: parseInt(match[1]),
      id: match[2],
      text: match[3].replace(/<[^>]*>/g, ""),
    });
  }
  return headings;
}

// Extract headings from Markdown string (for blogs stored as Markdown)
function extractMarkdownHeadings(content: string) {
  const regex = /^(#{2,3})\s+(.+)$/gm;
  const headings: { level: number; id: string; text: string }[] = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    const text = match[2].trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    headings.push({ level: match[1].length, id, text });
  }
  return headings;
}

function isHtml(content: string) {
  return /<[a-z][\s\S]*>/i.test(content);
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const blog = await prisma.blog.findUnique({
    where: { slug },
    include: {
      author: true,
      tags: true,
      images: true,
    },
  });

  if (!blog || !blog.published) {
    notFound();
  }

  const contentIsHtml = isHtml(blog.content);
  const headings = contentIsHtml
    ? extractHtmlHeadings(blog.content)
    : extractMarkdownHeadings(blog.content);

  const heroImage = blog.images?.[0]?.url || blog.image || null;
  const displayDate =
    blog.date ||
    new Date(blog.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const displayReadTime = `${blog.readTime} min read`;

  // Similar posts (other published blogs, excluding current)
  const similarBlogs = await prisma.blog.findMany({
    where: {
      published: true,
      id: { not: blog.id },
    },
    include: { images: true, author: true },
    orderBy: { createdAt: "desc" },
    take: 2,
  });

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 pt-24">
      <article className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb & Back */}
        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-8">
          <Link
            href="/blogs"
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blogs
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-cyan-400 font-medium">{blog.category}</span>
        </div>

        {/* Header */}
        <header className="max-w-4xl mx-auto text-center mb-12">
          <div className="inline-block px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-6">
            {blog.category}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-neutral-400">
            <div className="flex items-center gap-2">
              {blog.author.image || blog.author.avatar ? (
                <Image
                  src={(blog.author.image || blog.author.avatar)!}
                  alt={blog.author.name}
                  width={32}
                  height={32}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs">
                  {blog.author.name.charAt(0)}
                </div>
              )}
              <div className="text-left">
                <p className="text-white font-medium leading-none">
                  {blog.author.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{displayDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{displayReadTime}</span>
            </div>
          </div>
        </header>

        {/* Hero Image */}
        {heroImage && (
          <div className="relative w-full aspect-video md:aspect-[21/9] rounded-2xl overflow-hidden mb-16 border border-neutral-800 shadow-2xl shadow-cyan-900/10">
            <Image
              src={heroImage}
              alt={blog.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-60" />
          </div>
        )}

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
          {/* Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-32 h-fit order-2 lg:order-1">
            <div className="flex flex-col gap-8">
              <div>
                <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                  Share
                </h3>
                <ShareButtons title={blog.title} />
              </div>

              {headings.length > 0 && (
                <TableOfContents headings={headings} />
              )}

              {/* Blog details card */}
              <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-5">
                <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                  Details
                </h3>
                <div className="space-y-3 text-sm text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span>{displayDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>{displayReadTime}</span>
                  </div>
                  {blog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {blog.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-400 text-xs"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-8 order-1 lg:order-2">
            <div
              className="prose prose-invert prose-lg max-w-none text-neutral-300 font-sans
                prose-headings:font-extrabold prose-headings:text-white prose-headings:scroll-mt-32 prose-headings:tracking-tight
                prose-h2:text-4xl prose-h2:mt-20 prose-h2:mb-8 prose-h2:border-b prose-h2:border-neutral-800 prose-h2:pb-4
                prose-h3:text-3xl prose-h3:mt-16 prose-h3:mb-6
                prose-p:text-lg prose-p:leading-8 prose-p:mb-10 prose-p:text-neutral-300/90
                prose-li:my-3 prose-li:leading-relaxed prose-li:text-neutral-300/90
                prose-strong:text-white prose-strong:font-bold
                prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:underline
                prose-img:rounded-2xl prose-img:shadow-2xl prose-img:my-12 prose-img:border prose-img:border-neutral-800
                prose-blockquote:border-l-4 prose-blockquote:border-cyan-500 prose-blockquote:bg-neutral-900/30 prose-blockquote:py-6 prose-blockquote:px-8 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-blockquote:text-xl prose-blockquote:font-medium prose-blockquote:text-neutral-200 prose-blockquote:my-12"
            >
              {contentIsHtml ? (
                <div dangerouslySetInnerHTML={{ __html: blog.content }} />
              ) : (
                <MarkdownContent content={blog.content} />
              )}
            </div>

            {/* Tags */}
            {blog.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-wrap gap-2">
                {blog.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-sm text-neutral-400"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* Similar Articles */}
      {similarBlogs.length > 0 && (
        <section className="bg-neutral-950 border-t border-neutral-900 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-white mb-10">
              Similar Articles
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {similarBlogs.map((related) => {
                const relatedImage =
                  related.images?.[0]?.url || related.image || null;
                return (
                  <Link
                    key={related.id}
                    href={`/blogs/${related.slug}`}
                    className="group block"
                  >
                    <article className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 flex flex-col md:flex-row h-full">
                      <div className="relative w-full md:w-48 h-48 md:h-auto flex-shrink-0">
                        {relatedImage ? (
                          <Image
                            src={relatedImage}
                            alt={related.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-neutral-800" />
                        )}
                      </div>
                      <div className="p-6 flex flex-col justify-center">
                        <div className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
                          {related.category}
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                          {related.title}
                        </h3>
                        <p className="text-neutral-400 text-sm line-clamp-2 mb-4">
                          {related.excerpt}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                          <span>{related.date || new Date(related.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          <span>•</span>
                          <span>{related.readTime} min read</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}