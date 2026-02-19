import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const user = await prisma.user.findUnique({
      where: { username: params.username },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        avatarUrl: true,
        isPublic: true,
        createdAt: true,
        _count: { select: { media: true, collections: true } },
      },
    });

    if (!user || !user.isPublic) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const publicCollections = await prisma.collection.findMany({
      where: { userId: user.id, isPublic: true },
      include: {
        _count: { select: { items: true } },
        items: {
          take: 4,
          include: { media: { select: { coverImage: true, title: true, type: true } } },
          orderBy: { addedAt: "desc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    // Get media stats for the public profile
    const mediaByType = await prisma.media.groupBy({
      by: ["type"],
      where: { userId: user.id },
      _count: true,
    });

    const mediaByStatus = await prisma.media.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: true,
    });

    return NextResponse.json({
      data: {
        user,
        collections: publicCollections,
        stats: {
          byType: mediaByType.reduce((acc, item) => ({ ...acc, [item.type]: item._count }), {}),
          byStatus: mediaByStatus.reduce((acc, item) => ({ ...acc, [item.status]: item._count }), {}),
          totalMedia: user._count.media,
          totalCollections: user._count.collections,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/profile/[username] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
