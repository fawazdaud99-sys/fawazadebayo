import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const totalProjects = await db.project.count();
    const publishedProjects = await db.project.count({ where: { published: true } });
    const totalDesigns = await db.design.count();
    const publishedDesigns = await db.design.count({ where: { published: true } });
    const totalMessages = await db.contactMessage.count();
    const unreadMessages = await db.contactMessage.count({ where: { read: false } });
    const totalCVs = await db.cV.count();

    const cvs = await db.cV.findMany();
    const totalCVDownloads = cvs.reduce((sum, cv) => sum + cv.downloadCount, 0);

    const totalMedia = await db.mediaFile.count();

    // Get or create today's stats
    const today = new Date().toISOString().split("T")[0];
    let siteStats = await db.siteStats.findUnique({ where: { date: today } });
    if (!siteStats) {
      siteStats = await db.siteStats.create({
        data: { date: today, visitors: 1, cvDownloads: 0 },
      });
    } else {
      siteStats = await db.siteStats.update({
        where: { date: today },
        data: { visitors: { increment: 1 } },
      });
    }

    return NextResponse.json({
      totalProjects,
      publishedProjects,
      totalDesigns,
      publishedDesigns,
      totalMessages,
      unreadMessages,
      totalCVDownloads,
      totalCVs,
      totalMedia,
      todayVisitors: siteStats.visitors,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
