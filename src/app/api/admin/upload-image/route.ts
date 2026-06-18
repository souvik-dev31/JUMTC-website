// POST /api/admin/upload-image
// Generic image upload for admin UI. Uploads to Supabase "uploads" bucket under specified folder.

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const folder = (form.get("folder") as string) || "misc";

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "Only images allowed" }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "File too large" }, { status: 400 });

    const admin = createAdminClient();
    const BUCKET = "uploads";
    await admin.storage.createBucket(BUCKET, { public: true }).catch(() => {});

    const fileName = `${folder}/${Date.now()}-${(file as any).name}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error } = await admin.storage.from(BUCKET).upload(fileName, arrayBuffer, { contentType: file.type });
    if (error) {
      console.error("Upload error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data } = admin.storage.from(BUCKET).getPublicUrl(fileName);
    const publicUrl = `${data.publicUrl}?t=${Date.now()}`;

    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
