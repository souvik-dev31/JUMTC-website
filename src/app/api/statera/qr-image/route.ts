import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";

// Service-role client — bypasses RLS, works whether bucket is public or private
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Parses a Supabase storage URL into { bucket, path }
// Handles both:
//   .../storage/v1/object/public/<bucket>/<path>
//   .../storage/v1/object/sign/<bucket>/<path>
function parseSupabaseStorageUrl(
  url: string
): { bucket: string; path: string } | null {
  try {
    const match = url.match(
      /\/storage\/v1\/object\/(?:public|sign)\/([^/?]+)\/(.+?)(\?|$)/
    );
    if (!match) return null;
    return { bucket: match[1], path: match[2] };
  } catch {
    return null;
  }
}

// GET /api/statera/qr-image
// Proxies the QR image through Vercel using a fresh signed URL each time,
// so it works regardless of whether the Supabase bucket is public or private.
export async function GET() {
  try {
    const setting = await (prisma as any).stateraSetting.findFirst();
    const imageUrl: string | null = setting?.qrImageUrl ?? null;

    if (!imageUrl) {
      return new NextResponse("QR image not configured", { status: 404 });
    }

    // Parse bucket + object path from the stored URL
    const parsed = parseSupabaseStorageUrl(imageUrl);

    let fetchUrl = imageUrl;

    if (parsed) {
      // Generate a fresh signed URL via service role (valid 1 h)
      // This works whether the bucket is public or private
      const { data, error } = await supabaseAdmin.storage
        .from(parsed.bucket)
        .createSignedUrl(parsed.path, 3600);

      if (error || !data?.signedUrl) {
        console.error("[qr-image proxy] signed URL error:", error?.message);
        return new NextResponse("Could not generate signed URL", { status: 500 });
      }
      fetchUrl = data.signedUrl;
    }

    const upstream = await fetch(fetchUrl);

    if (!upstream.ok) {
      console.error("[qr-image proxy] upstream status:", upstream.status, fetchUrl);
      return new NextResponse("Failed to fetch QR image", {
        status: upstream.status,
      });
    }

    const contentType = upstream.headers.get("content-type") ?? "image/png";
    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        // Cache for 5 min on Vercel edge; clients revalidate every 5 min
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("[qr-image proxy] error:", err);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
