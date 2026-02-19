import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// Content-based recommendation engine (no external API needed)
function computeRecommendations(
  userMedia: any[],
  allGenres: string[]
): { genre: string; score: number; reason: string }[] {
  // Count genre frequencies, weighted by rating and status
  const genreScores: Record<string, { total: number; count: number; rated: number }> = {};

  for (const item of userMedia) {
    if (!item.genre) continue;
    const genres = item.genre.split(",").map((g: string) => g.trim().toLowerCase());

    for (const genre of genres) {
      if (!genreScores[genre]) {
        genreScores[genre] = { total: 0, count: 0, rated: 0 };
      }
      genreScores[genre].count++;

      // Weight by rating (higher rated = more preferred)
      if (item.rating) {
        genreScores[genre].total += item.rating;
        genreScores[genre].rated++;
      }

      // Bonus for completed/owned items (shows engagement)
      if (item.status === "completed" || item.status === "owned") {
        genreScores[genre].total += 2;
        genreScores[genre].rated++;
      }
    }
  }

  // Calculate average score per genre
  const recommendations = Object.entries(genreScores)
    .map(([genre, data]) => ({
      genre,
      score: data.rated > 0 ? data.total / data.rated : data.count,
      count: data.count,
      reason: `You have ${data.count} ${genre} item${data.count > 1 ? "s" : ""} with an avg rating of ${
        data.rated > 0 ? (data.total / data.rated).toFixed(1) : "N/A"
      }`,
    }))
    .sort((a, b) => b.score - a.score);

  return recommendations;
}

function generateInsights(userMedia: any[]) {
  const totalItems = userMedia.length;
  if (totalItems === 0) {
    return {
      summary: "Your collection is empty. Start adding some media to get personalized insights!",
      topGenres: [],
      completionRate: 0,
      avgRating: 0,
      suggestions: ["Add your favorite movies, games, or music to get started."],
    };
  }

  const byType: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const ratings: number[] = [];

  for (const item of userMedia) {
    byType[item.type] = (byType[item.type] || 0) + 1;
    byStatus[item.status] = (byStatus[item.status] || 0) + 1;
    if (item.rating) ratings.push(item.rating);
  }

  const completed = byStatus["completed"] || 0;
  const completionRate = totalItems > 0 ? (completed / totalItems) * 100 : 0;
  const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  const topType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0];
  const wishlistCount = byStatus["wishlist"] || 0;

  const suggestions: string[] = [];

  if (wishlistCount > 5) {
    suggestions.push(
      `You have ${wishlistCount} items on your wishlist. Consider picking one to start next!`
    );
  }

  if (completionRate < 30 && totalItems > 3) {
    suggestions.push(
      "Your completion rate is low. Try finishing some items before adding more."
    );
  }

  if (ratings.length < totalItems * 0.5) {
    suggestions.push(
      "Rate more items to get better personalized recommendations."
    );
  }

  if (Object.keys(byType).length === 1 && totalItems > 5) {
    suggestions.push(
      `All your items are ${topType[0]}s. Try exploring other media types!`
    );
  }

  const recommendations = computeRecommendations(userMedia, []);

  return {
    summary: `Your collection has ${totalItems} items across ${Object.keys(byType).length} media type${
      Object.keys(byType).length > 1 ? "s" : ""
    }. Your most collected type is ${topType[0]}s (${topType[1]} items).`,
    topGenres: recommendations.slice(0, 5),
    completionRate: Math.round(completionRate),
    avgRating: Math.round(avgRating * 10) / 10,
    byType,
    byStatus,
    suggestions,
  };
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userMedia = await prisma.media.findMany({
      where: { userId: session.user.id },
      include: { tags: true },
    });

    const insights = generateInsights(userMedia);

    return NextResponse.json({ data: insights });
  } catch (error) {
    console.error("GET /api/ai/recommend error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
