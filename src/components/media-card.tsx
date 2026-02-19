"use client";

import Link from "next/link";
import { Film, Music, Gamepad2, BookOpen, Tv, Star } from "lucide-react";
import { StatusBadge } from "./status-badge";

const typeIcons: Record<string, any> = {
  movie: Film,
  music: Music,
  game: Gamepad2,
  book: BookOpen,
  tv_show: Tv,
};

const typeColors: Record<string, string> = {
  movie: "bg-blue-100 text-blue-700",
  music: "bg-purple-100 text-purple-700",
  game: "bg-green-100 text-green-700",
  book: "bg-amber-100 text-amber-700",
  tv_show: "bg-pink-100 text-pink-700",
};

interface MediaCardProps {
  media: {
    id: string;
    title: string;
    type: string;
    creator?: string | null;
    releaseDate?: string | null;
    genre?: string | null;
    coverImage?: string | null;
    rating?: number | null;
    status: string;
    tags?: { id: string; name: string }[];
  };
}

export function MediaCard({ media }: MediaCardProps) {
  const Icon = typeIcons[media.type] || Film;

  return (
    <Link href={`/library/${media.id}`} className="group">
      <div className="card overflow-hidden hover:shadow-md hover:border-brand-200 transition-all duration-200">
        {/* Cover Image */}
        <div className="aspect-[3/4] relative bg-gray-100 overflow-hidden">
          {media.coverImage ? (
            <img
              src={media.coverImage}
              alt={media.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Icon className="h-16 w-16 text-gray-300" />
            </div>
          )}
          <div className="absolute top-2 left-2">
            <span className={`badge ${typeColors[media.type] || "bg-gray-100 text-gray-700"}`}>
              {media.type.replace("_", " ")}
            </span>
          </div>
          {media.rating && (
            <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/70 text-white rounded-full px-2 py-0.5 text-xs font-medium">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {media.rating.toFixed(1)}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-semibold text-sm text-gray-900 truncate group-hover:text-brand-600 transition-colors">
            {media.title}
          </h3>
          {media.creator && (
            <p className="text-xs text-gray-500 truncate mt-0.5">{media.creator}</p>
          )}
          <div className="mt-2 flex items-center justify-between">
            <StatusBadge status={media.status} size="sm" />
            {media.releaseDate && (
              <span className="text-xs text-gray-400">
                {media.releaseDate.split("-")[0] || media.releaseDate.split(",").pop()?.trim()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
