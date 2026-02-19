"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Film,
  Music,
  Gamepad2,
  BookOpen,
  Tv,
  Globe,
  Calendar,
  Library,
  FolderOpen,
  Loader2,
  User as UserIcon,
} from "lucide-react";

const typeIcons: Record<string, any> = {
  movie: Film,
  music: Music,
  game: Gamepad2,
  book: BookOpen,
  tv_show: Tv,
};

export default function PublicProfilePage() {
  const params = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/profile/${params.username}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => setProfile(data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [params.username]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <UserIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">Profile Not Found</h1>
        <p className="text-gray-500">This user doesn&apos;t exist or their profile is private.</p>
      </div>
    );
  }

  const { user, collections, stats } = profile;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="card p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span className="text-2xl font-bold text-brand-600">
                {(user.name || user.username)[0].toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user.name || user.username}
            </h1>
            <p className="text-sm text-gray-500">@{user.username}</p>
            {user.bio && <p className="text-sm text-gray-600 mt-1">{user.bio}</p>}
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <Library className="h-3 w-3" />
                {stats.totalMedia} items
              </span>
              <span className="flex items-center gap-1">
                <FolderOpen className="h-3 w-3" />
                {stats.totalCollections} collections
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      {Object.keys(stats.byType).length > 0 && (
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Collection Stats</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Object.entries(stats.byType).map(([type, count]) => {
              const Icon = typeIcons[type] || Film;
              return (
                <div key={type} className="text-center">
                  <Icon className="h-8 w-8 text-gray-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{count as number}</p>
                  <p className="text-xs text-gray-500 capitalize">{type.replace("_", " ")}s</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Public Collections */}
      {collections.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-green-500" />
            Public Collections
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((col: any) => (
              <Link key={col.id} href={`/collections/${col.id}`}>
                <div className="card overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-24 bg-gray-100 grid grid-cols-4 gap-px overflow-hidden">
                    {col.items.slice(0, 4).map((item: any, i: number) => (
                      <div key={i} className="bg-gray-200">
                        {item.media.coverImage ? (
                          <img
                            src={item.media.coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full" />
                        )}
                      </div>
                    ))}
                    {Array.from({ length: Math.max(0, 4 - col.items.length) }).map((_, i) => (
                      <div key={`e-${i}`} className="bg-gray-100" />
                    ))}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900">{col.name}</h3>
                    {col.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                        {col.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {col._count.items} items
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {collections.length === 0 && Object.keys(stats.byType).length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">This user hasn&apos;t shared any collections yet.</p>
        </div>
      )}
    </div>
  );
}
