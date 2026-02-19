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
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const sort = searchParams.get("sort") || "updatedAt";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: any = { userId: session.user.id };
    if (type) where.type = type;
    if (status) where.status = status;

    const [media, total] = await Promise.all([
      prisma.media.findMany({
        where,
        include: { tags: true },
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.media.count({ where }),
    ]);

    return NextResponse.json({ data: media, total, page, limit });
  } catch (error) {
    console.error("GET /api/media error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, type, creator, releaseDate, genre, description, coverImage, rating, status, notes, platform, externalId, tags } = body;

    if (!title || !type) {
      return NextResponse.json({ error: "Title and type are required" }, { status: 400 });
    }

    const validTypes = ["movie", "music", "game", "book", "tv_show"];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: "Invalid media type" }, { status: 400 });
    }

    const validStatuses = ["owned", "wishlist", "currently_using", "completed"];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const media = await prisma.media.create({
      data: {
        title,
        type,
        creator: creator || null,
        releaseDate: releaseDate || null,
        genre: genre || null,
        description: description || null,
        coverImage: coverImage || null,
        rating: rating ? parseFloat(rating) : null,
        status: status || "wishlist",
        notes: notes || null,
        platform: platform || null,
        externalId: externalId || null,
        userId: session.user.id,
        tags: tags?.length
          ? { create: tags.map((t: string) => ({ name: t.toLowerCase().trim() })) }
          : undefined,
      },
      include: { tags: true },
    });

    return NextResponse.json({ data: media }, { status: 201 });
  } catch (error) {
    console.error("POST /api/media error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
