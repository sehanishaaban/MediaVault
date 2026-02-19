import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title");
    const type = searchParams.get("type") || "movie";

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Use OMDB API for movies/TV shows
    if ((type === "movie" || type === "tv_show") && process.env.OMDB_API_KEY) {
      const omdbType = type === "movie" ? "movie" : "series";
      const res = await fetch(
        `https://www.omdbapi.com/?t=${encodeURIComponent(title)}&type=${omdbType}&apikey=${process.env.OMDB_API_KEY}`
      );
      const data = await res.json();

      if (data.Response === "True") {
        return NextResponse.json({
          data: {
            title: data.Title,
            creator: data.Director !== "N/A" ? data.Director : data.Writer,
            releaseDate: data.Released !== "N/A" ? data.Released : data.Year,
            genre: data.Genre,
            description: data.Plot,
            coverImage: data.Poster !== "N/A" ? data.Poster : null,
            externalId: data.imdbID,
          },
        });
      }
    }

    // Fallback: return empty suggestions
    return NextResponse.json({
      data: null,
      message: "No auto-fill data found. You can add an OMDB API key for movie/TV auto-fill.",
    });
  } catch (error) {
    console.error("GET /api/ai/autofill error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
