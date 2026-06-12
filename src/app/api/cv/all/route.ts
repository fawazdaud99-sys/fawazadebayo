import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const cvs = await db.cV.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(cvs);
  } catch (error) {
    console.error("Error fetching CVs:", error);
    return NextResponse.json({ error: "Failed to fetch CVs" }, { status: 500 });
  }
}
