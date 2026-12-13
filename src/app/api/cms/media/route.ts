import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import path from "path";
import fs from "fs/promises";
import fsSync from "fs";
import sharp from "sharp";

export async function GET() {
  const media = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ media });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const publicMediaDir = path.join(process.cwd(), "public", "uploads", "media");
    if (!fsSync.existsSync(/*turbopackIgnore: true*/ publicMediaDir)) {
      await fs.mkdir(/*turbopackIgnore: true*/ publicMediaDir, { recursive: true });
    }

    const bytes = await file.arrayBuffer();
    const rawBuffer = Buffer.from(bytes);

    let finalBuffer: Buffer = rawBuffer;
    let safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    let mimeType = file.type || "application/octet-stream";

    // Auto-compress raster images and convert to .webp
    if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
      try {
        finalBuffer = await sharp(rawBuffer)
          .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82, effort: 5 })
          .toBuffer();
        const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9.-]/g, "_");
        safeName = `${Date.now()}-${baseName}.webp`;
        mimeType = "image/webp";
      } catch (err) {
        console.warn("Media WebP conversion fallback:", err);
      }
    }

    const filePath = path.join(publicMediaDir, safeName);
    await fs.writeFile(/*turbopackIgnore: true*/ filePath, finalBuffer);

    const media = await prisma.media.create({
      data: {
        filename: safeName,
        url: `/uploads/media/${safeName}`,
        mimeType,
        size: finalBuffer.byteLength,
      },
    });

    return NextResponse.json({ media }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
