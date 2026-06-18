import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/blogs — List all published blogs
export async function GET(req: NextRequest) {
  try {
    const blogs = await (prisma as any).blog.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true } },
        tags: true,
        images: true,
      },
    });
    return NextResponse.json({ blogs });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 });
  }
}
