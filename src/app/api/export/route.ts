import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const media = await prisma.media.findMany({
      where: { userId: session.user.id },
      include: { tags: true },
      orderBy: { title: "asc" },
    });

    const exportData = media.map((item) => ({
      title: item.title,
      type: item.type,
      creator: item.creator,
      releaseDate: item.releaseDate,
      genre: item.genre,
      description: item.description,
      coverImage: item.coverImage,
      rating: item.rating,
      status: item.status,
      notes: item.notes,
      platform: item.platform,
      tags: item.tags.map((t) => t.name),
    }));

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="media-collection-${new Date().toISOString().split("T")[0]}.json"`,
      },
    });
  } catch (error) {
    console.error("GET /api/export error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
