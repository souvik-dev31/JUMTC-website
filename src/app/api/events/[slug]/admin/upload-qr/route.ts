// POST /api/events/[slug]/admin/upload-qr
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { slug } = await params;

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const adminSupabase = createAdminClient();
    const fileExt = file.name.split(".").pop();
    const fileName = `qr/${slug}-${Date.now()}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await adminSupabase.storage
      .from("event-images")
      .upload(fileName, buffer, { contentType: file.type, upsert: true });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: { publicUrl } } = adminSupabase.storage.from("event-images").getPublicUrl(fileName);

    await (prisma as any).event.update({
      where: { slug },
      data: { qrImageUrl: publicUrl },
    });

    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error("[Event Upload QR]", err);
    return NextResponse.json({ error: "Failed to upload QR." }, { status: 500 });
  }
}
