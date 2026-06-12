import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const featured = url.searchParams.get("featured");

    const where: Record<string, unknown> = { published: true };
    if (category) where.category = category;
    if (featured === "true") where.featured = true;

    const designs = await db.design.findMany({
      where,
      orderBy: { order: "asc" },
    });
    return NextResponse.json(designs);
  } catch (error) {
    console.error("Error fetching designs:", error);
    return NextResponse.json({ error: "Failed to fetch designs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, category, tags, images, featured, published, order } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const design = await db.design.create({
      data: {
        title,
        description: description || null,
        category: category || "ui-ux",
        tags: JSON.stringify(tags || []),
        images: JSON.stringify(images || []),
        featured: featured || false,
        published: published !== undefined ? published : true,
        order: order || 0,
      },
    });

    return NextResponse.json(design, { status: 201 });
  } catch (error) {
    console.error("Error creating design:", error);
    return NextResponse.json({ error: "Failed to create design" }, { status: 500 });
  }
}
