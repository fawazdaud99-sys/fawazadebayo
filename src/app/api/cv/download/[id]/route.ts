import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readFile, stat } from "fs/promises";
import path from "path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cv = await db.cV.findUnique({ where: { id } });

    if (!cv) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    // Build the file path
    const filePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "cv",
      cv.filename
    );

    // Check if file exists
    let fileStats;
    try {
      fileStats = await stat(filePath);
    } catch {
      return NextResponse.json(
        { error: "CV file not found on disk" },
        { status: 404 }
      );
    }

    // Read the file
    const fileBuffer = await readFile(filePath);

    // Determine content type based on extension
    const ext = path.extname(cv.originalName).toLowerCase();
    const contentTypes: Record<string, string> = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    const contentType = contentTypes[ext] || "application/octet-stream";

    // Increment download count
    await db.cV.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    // Return file with download headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${cv.originalName}"`,
        "Content-Length": fileStats.size.toString(),
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Error downloading CV:", error);
    return NextResponse.json(
      { error: "Failed to download CV" },
      { status: 500 }
    );
  }
}
