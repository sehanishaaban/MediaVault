import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const genre = searchParams.get("genre");
    const minRating = searchParams.get("minRating");
    const maxRating = searchParams.get("maxRating");

    if (!q && !type && !status && !genre) {
      return NextResponse.json({ error: "At least one search parameter is required" }, { status: 400 });
    }

    const where: any = { userId: session.user.id };

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { creator: { contains: q } },
        { genre: { contains: q } },
        { description: { contains: q } },
        { notes: { contains: q } },
        { platform: { contains: q } },
      ];
    }

    if (type) where.type = type;
    if (status) where.status = status;
    if (genre) where.genre = { contains: genre };
    if (minRating) where.rating = { ...where.rating, gte: parseFloat(minRating) };
    if (maxRating) where.rating = { ...where.rating, lte: parseFloat(maxRating) };

    const results = await prisma.media.findMany({
      where,
      include: { tags: true },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ data: results, total: results.length });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
