import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const projects = await db.project.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, technologies, category, githubUrl, liveUrl, coverImage, galleryImages, animationStyle, published, order } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }

    const project = await db.project.create({
      data: {
        title,
        description,
        technologies: technologies || "",
        category: category || "web",
        githubUrl: githubUrl || null,
        liveUrl: liveUrl || null,
        coverImage: coverImage || null,
        galleryImages: JSON.stringify(galleryImages || []),
        animationStyle: animationStyle || "fade",
        published: published !== undefined ? published : true,
        order: order || 0,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
