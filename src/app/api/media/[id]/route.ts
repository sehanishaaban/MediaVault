import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const media = await prisma.media.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: { tags: true, collections: { include: { collection: true } } },
    });

    if (!media) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ data: media });
  } catch (error) {
    console.error("GET /api/media/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.media.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const { title, type, creator, releaseDate, genre, description, coverImage, rating, status, notes, platform, externalId, tags } = body;

    // Update tags if provided
    if (tags !== undefined) {
      await prisma.tag.deleteMany({ where: { mediaId: params.id } });
      if (tags.length > 0) {
        await prisma.tag.createMany({
          data: tags.map((t: string) => ({
            name: t.toLowerCase().trim(),
            mediaId: params.id,
          })),
        });
      }
    }

    const media = await prisma.media.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(type !== undefined && { type }),
        ...(creator !== undefined && { creator }),
        ...(releaseDate !== undefined && { releaseDate }),
        ...(genre !== undefined && { genre }),
        ...(description !== undefined && { description }),
        ...(coverImage !== undefined && { coverImage }),
        ...(rating !== undefined && { rating: rating ? parseFloat(rating) : null }),
        ...(status !== undefined && { status }),
        ...(notes !== undefined && { notes }),
        ...(platform !== undefined && { platform }),
        ...(externalId !== undefined && { externalId }),
      },
      include: { tags: true },
    });

    return NextResponse.json({ data: media });
  } catch (error) {
    console.error("PUT /api/media/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.media.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.media.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("DELETE /api/media/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
