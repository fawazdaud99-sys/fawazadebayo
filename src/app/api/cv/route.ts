import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const activeCV = await db.cV.findFirst({ where: { active: true } });
    return NextResponse.json(activeCV);
  } catch (error) {
    console.error("Error fetching CV:", error);
    return NextResponse.json({ error: "Failed to fetch CV" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { filename, originalName, version } = body;

    if (!filename || !originalName) {
      return NextResponse.json({ error: "Filename and original name are required" }, { status: 400 });
    }

    // Deactivate all existing CVs
    await db.cV.updateMany({ where: { active: true }, data: { active: false } });

    const cv = await db.cV.create({
      data: {
        filename,
        originalName,
        version: version || "1.0",
        active: true,
      },
    });

    return NextResponse.json(cv, { status: 201 });
  } catch (error) {
    console.error("Error creating CV:", error);
    return NextResponse.json({ error: "Failed to create CV" }, { status: 500 });
  }
}
