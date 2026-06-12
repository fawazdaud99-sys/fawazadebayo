import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const designs = await db.design.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(designs);
  } catch (error) {
    console.error("Error fetching all designs:", error);
    return NextResponse.json({ error: "Failed to fetch designs" }, { status: 500 });
  }
}
