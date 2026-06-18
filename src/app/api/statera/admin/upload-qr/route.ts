// POST /api/statera/admin/upload-qr
// Accepts a multipart/form-data file, uploads to Supabase Storage bucket "statera",
// returns the public URL. Protected: requires Supabase Auth (admin only).

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

const BUCKET = "statera";
const QR_PATH = "qr/upi-qr.png"; // always overwrite the same file

export async function POST(req: NextRequest) {
  try {
    // Verify admin auth
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }

    // Parse multipart form
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Validate: must be an image
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    // Max 2 MB
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 2 MB." },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Ensure bucket exists (ignore error if it already exists)
    await adminClient.storage.createBucket(BUCKET, { public: true }).catch(() => {});

    // Upload (upsert = overwrite existing file)
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await adminClient.storage
      .from(BUCKET)
      .upload(QR_PATH, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Supabase storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Upload failed: " + uploadError.message },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = adminClient.storage
      .from(BUCKET)
      .getPublicUrl(QR_PATH);

    // Append a cache-busting timestamp so the browser always shows the latest image
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    return NextResponse.json({ url: publicUrl });
  } catch (error: any) {
    console.error("Upload QR error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
