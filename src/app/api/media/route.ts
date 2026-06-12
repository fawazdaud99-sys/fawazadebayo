import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const folder = url.searchParams.get("folder");

    const where: Record<string, unknown> = {};
    if (folder) where.folder = folder;

    const files = await db.mediaFile.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(files);
  } catch (error) {
    console.error("Error fetching media:", error);
    return NextResponse.json({ error: "Failed to fetch media" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { filename, originalName, mimeType, size, folder, altText } = body;

    if (!filename || !originalName) {
      return NextResponse.json({ error: "Filename is required" }, { status: 400 });
    }

    const file = await db.mediaFile.create({
      data: {
        filename,
        originalName,
        mimeType: mimeType || "image/png",
        size: size || 0,
        folder: folder || "root",
        altText: altText || null,
      },
    });

    return NextResponse.json(file, { status: 201 });
  } catch (error) {
    console.error("Error creating media file:", error);
    return NextResponse.json({ error: "Failed to create media file" }, { status: 500 });
  }
}
