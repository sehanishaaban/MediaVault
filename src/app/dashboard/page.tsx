"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Film,
  Music,
  Gamepad2,
  BookOpen,
  Tv,
  Plus,
  TrendingUp,
  Star,
  Library,
  FolderOpen,
  Sparkles,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { MediaCard } from "@/components/media-card";

const typeIcons: Record<string, any> = {
  movie: Film,
  music: Music,
  game: Gamepad2,
  book: BookOpen,
  tv_show: Tv,
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/stats").then((r) => r.json()),
      fetch("/api/ai/recommend").then((r) => r.json()),
    ])
      .then(([statsRes, insightsRes]) => {
        setStats(statsRes.data);
        setInsights(insightsRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {session?.user?.name || "there"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Here&apos;s an overview of your media collection
          </p>
        </div>
        <Link href="/library/add" className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Media
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-brand-50 flex items-center justify-center">
              <Library className="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalMedia || 0}</p>
              <p className="text-xs text-gray-500">Total Items</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {insights?.completionRate || 0}%
              </p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <Star className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {insights?.avgRating || "---"}
              </p>
              <p className="text-xs text-gray-500">Avg Rating</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
              <FolderOpen className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.collectionCount || 0}</p>
              <p className="text-xs text-gray-500">Collections</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* By Type */}
          {stats?.byType && Object.keys(stats.byType).length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Collection Breakdown</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(stats.byType).map(([type, count]) => {
                  const Icon = typeIcons[type] || Film;
                  return (
                    <Link
                      key={type}
                      href={`/library?type=${type}`}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Icon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {type.replace("_", " ")}s
                        </p>
                        <p className="text-xs text-gray-500">{count as number} items</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recently Added */}
          {stats?.recentlyAdded?.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recently Added</h2>
                <Link
                  href="/library"
                  className="text-sm text-brand-600 hover:text-brand-700 flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {stats.recentlyAdded.map((media: any) => (
                  <MediaCard key={media.id} media={media} />
                ))}
              </div>
            </div>
          )}

          {/* Top Rated */}
          {stats?.topRated?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Rated</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {stats.topRated.map((media: any) => (
                  <MediaCard key={media.id} media={media} />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {stats?.totalMedia === 0 && (
            <div className="card p-12 text-center">
              <Library className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Your library is empty
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Start by adding some movies, games, music, or books to your collection.
              </p>
              <Link href="/library/add" className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Your First Item
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar - AI Insights */}
        <div className="space-y-6">
          {insights && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-brand-600" />
                <h2 className="text-lg font-semibold text-gray-900">AI Insights</h2>
              </div>

              <p className="text-sm text-gray-600 mb-4">{insights.summary}</p>

              {/* Top Genres */}
              {insights.topGenres?.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Your Top Genres
                  </h3>
                  <div className="space-y-2">
                    {insights.topGenres.slice(0, 5).map((g: any, i: number) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 capitalize">{g.genre}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-500 rounded-full"
                              style={{
                                width: `${Math.min(100, (g.score / 10) * 100)}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8 text-right">
                            {g.score.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {insights.suggestions?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {insights.suggestions.map((s: string, i: number) => (
                      <li key={i} className="text-sm text-gray-600 flex gap-2">
                        <span className="text-brand-500 mt-0.5">&#8226;</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h2>
            <div className="space-y-2">
              <Link href="/library/add" className="btn-secondary w-full justify-start">
                <Plus className="h-4 w-4" />
                Add new media
              </Link>
              <Link href="/collections" className="btn-secondary w-full justify-start">
                <FolderOpen className="h-4 w-4" />
                Manage collections
              </Link>
              <Link
                href={`/u/${session?.user?.username}`}
                className="btn-secondary w-full justify-start"
              >
                <TrendingUp className="h-4 w-4" />
                View public profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
