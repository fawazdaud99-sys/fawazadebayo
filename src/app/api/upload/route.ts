import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// Next.js App Router route segment config
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    // Parse FormData from the request
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid request. Please upload a file using multipart/form-data." },
        { status: 400 }
      );
    }

    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "uploads";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB." },
        { status: 400 }
      );
    }

    // Get file extension
    const ext = path.extname(file.name).toLowerCase();
    const allowedExtensions = [
      ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg",
      ".pdf", ".doc", ".docx",
      ".zip", ".rar",
    ];
    // Allow files with no extension (some files might not have one)
    if (ext && !allowedExtensions.includes(ext)) {
      return NextResponse.json(
        { error: `File type "${ext}" is not allowed. Allowed types: images, PDFs, docs, archives.` },
        { status: 400 }
      );
    }

    // Generate unique filename — ensure it always has an extension
    const uniqueId = randomUUID();
    const filename = ext ? `${uniqueId}${ext}` : `${uniqueId}`;

    // Ensure the target directory exists and write file
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    return NextResponse.json({
      filename,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      folder,
      url: `/uploads/${folder}/${filename}`,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filename = searchParams.get("filename");
    const folder = searchParams.get("folder") || "uploads";

    if (!filename) {
      return NextResponse.json(
        { error: "Filename is required" },
        { status: 400 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      folder,
      filename
    );

    try {
      await unlink(filePath);
    } catch {
      // File may not exist, that's okay
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    );
  }
}
