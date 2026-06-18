// src/app/(public)/blogs/page.tsx
import React from "react";
import BlogCard from "../../../components/BlogCard";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Technical Blogs | Mechatronics Club",
  description: "Insights, tutorials, and stories from our community of robotics enthusiasts.",
};

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  const blogs = await prisma.blog.findMany({
    where: { published: true },
    include: { author: true, images: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-24">
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/80 border border-neutral-800 mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            <span className="text-xs text-cyan-400 font-medium tracking-wide uppercase">Knowledge Hub</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Latest <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Insights</span>
          </h1>
          <p className="text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Deep dives into robotics, AI, and engineering. Written by the engineers of JUMTC.
          </p>
        </header>

        {blogs.length === 0 ? (
          <p className="text-center text-neutral-500 py-20">No blog posts published yet.</p>
        ) : (
          <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => (
              <BlogCard
                key={post.id}
                blog={{
                  id: post.id,
                  title: post.title,
                  excerpt: post.excerpt,
                  image: post.image ?? post.images?.[0]?.url ?? "/images/logo.jpeg",
                  tag: post.category,
                  author: post.author?.name,
                  date: new Date(post.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }),
                  href: `/blogs/${post.slug}`,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}