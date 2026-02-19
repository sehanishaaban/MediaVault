import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const collection = await prisma.collection.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!collection) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 });
    }

    const { mediaId } = await req.json();

    if (!mediaId) {
      return NextResponse.json({ error: "mediaId is required" }, { status: 400 });
    }

    // Verify media belongs to user
    const media = await prisma.media.findFirst({
      where: { id: mediaId, userId: session.user.id },
    });

    if (!media) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const item = await prisma.collectionItem.upsert({
      where: {
        collectionId_mediaId: { collectionId: params.id, mediaId },
      },
      create: { collectionId: params.id, mediaId },
      update: {},
      include: { media: true },
    });

    return NextResponse.json({ data: item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/collections/[id]/items error:", error);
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

    const collection = await prisma.collection.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!collection) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 });
    }

    const { mediaId } = await req.json();

    await prisma.collectionItem.deleteMany({
      where: { collectionId: params.id, mediaId },
    });

    return NextResponse.json({ message: "Removed" });
  } catch (error) {
    console.error("DELETE /api/collections/[id]/items error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
