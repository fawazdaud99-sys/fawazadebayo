import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.mediaFile.delete({ where: { id } });
    return NextResponse.json({ message: "Media file deleted successfully" });
  } catch (error) {
    console.error("Error deleting media file:", error);
    return NextResponse.json({ error: "Failed to delete media file" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const file = await db.mediaFile.update({
      where: { id },
      data: {
        ...(body.altText !== undefined && { altText: body.altText }),
        ...(body.folder !== undefined && { folder: body.folder }),
      },
    });
    return NextResponse.json(file);
  } catch (error) {
    console.error("Error updating media file:", error);
    return NextResponse.json({ error: "Failed to update media file" }, { status: 500 });
  }
}
