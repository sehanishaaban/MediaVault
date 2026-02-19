import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const [
      totalMedia,
      byType,
      byStatus,
      recentlyAdded,
      topRated,
      collectionCount,
    ] = await Promise.all([
      prisma.media.count({ where: { userId } }),
      prisma.media.groupBy({
        by: ["type"],
        where: { userId },
        _count: true,
      }),
      prisma.media.groupBy({
        by: ["status"],
        where: { userId },
        _count: true,
      }),
      prisma.media.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { tags: true },
      }),
      prisma.media.findMany({
        where: { userId, rating: { not: null } },
        orderBy: { rating: "desc" },
        take: 5,
        include: { tags: true },
      }),
      prisma.collection.count({ where: { userId } }),
    ]);

    return NextResponse.json({
      data: {
        totalMedia,
        byType: byType.reduce((acc, item) => ({ ...acc, [item.type]: item._count }), {}),
        byStatus: byStatus.reduce((acc, item) => ({ ...acc, [item.status]: item._count }), {}),
        recentlyAdded,
        topRated,
        collectionCount,
      },
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
