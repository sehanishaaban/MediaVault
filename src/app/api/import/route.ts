import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await req.json();

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Expected an array of media items" }, { status: 400 });
    }

    const validTypes = ["movie", "music", "game", "book", "tv_show"];
    const validStatuses = ["owned", "wishlist", "currently_using", "completed"];

    let imported = 0;
    let skipped = 0;

    for (const item of items) {
      if (!item.title || !item.type || !validTypes.includes(item.type)) {
        skipped++;
        continue;
      }

      await prisma.media.create({
        data: {
          title: item.title,
          type: item.type,
          creator: item.creator || null,
          releaseDate: item.releaseDate || null,
          genre: item.genre || null,
          description: item.description || null,
          coverImage: item.coverImage || null,
          rating: item.rating ? parseFloat(item.rating) : null,
          status: validStatuses.includes(item.status) ? item.status : "wishlist",
          notes: item.notes || null,
          platform: item.platform || null,
          userId: session.user.id,
          tags: item.tags?.length
            ? { create: item.tags.map((t: string) => ({ name: t.toLowerCase().trim() })) }
            : undefined,
        },
      });
      imported++;
    }

    return NextResponse.json({
      data: { imported, skipped, total: items.length },
    });
  } catch (error) {
    console.error("POST /api/import error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
