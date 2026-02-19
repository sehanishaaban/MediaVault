"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Star,
  Film,
  Music,
  Gamepad2,
  BookOpen,
  Tv,
  Calendar,
  User,
  Tag,
  Monitor,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

const typeIcons: Record<string, any> = {
  movie: Film,
  music: Music,
  game: Gamepad2,
  book: BookOpen,
  tv_show: Tv,
};

export default function MediaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [media, setMedia] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/media/${params.id}`)
      .then((r) => r.json())
      .then((data) => setMedia(data.data))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    setDeleting(true);
    await fetch(`/api/media/${params.id}`, { method: "DELETE" });
    router.push("/library");
    router.refresh();
  };

  const handleStatusChange = async (newStatus: string) => {
    const res = await fetch(`/api/media/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const data = await res.json();
    setMedia(data.data);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!media) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Not Found</h1>
        <p className="text-gray-500 mb-4">This media item doesn&apos;t exist.</p>
        <Link href="/library" className="btn-primary">
          Back to Library
        </Link>
      </div>
    );
  }

  const Icon = typeIcons[media.type] || Film;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back + Actions */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/library"
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Library
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/library/${media.id}/edit`} className="btn-secondary btn-sm">
            <Edit className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-danger btn-sm"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="sm:flex">
          {/* Cover */}
          <div className="sm:w-64 flex-shrink-0 bg-gray-100">
            {media.coverImage ? (
              <img
                src={media.coverImage}
                alt={media.title}
                className="w-full sm:h-full object-cover"
              />
            ) : (
              <div className="w-full h-64 sm:h-full flex items-center justify-center">
                <Icon className="h-20 w-20 text-gray-300" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="badge bg-gray-100 text-gray-600 mb-2 capitalize">
                  {media.type.replace("_", " ")}
                </span>
                <h1 className="text-2xl font-bold text-gray-900">{media.title}</h1>
              </div>
              {media.rating && (
                <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="text-lg font-bold text-amber-700">
                    {media.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-amber-500">/10</span>
                </div>
              )}
            </div>

            {/* Meta */}
            <div className="mt-4 space-y-2">
              {media.creator && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="h-4 w-4 text-gray-400" />
                  {media.creator}
                </div>
              )}
              {media.releaseDate && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {media.releaseDate}
                </div>
              )}
              {media.genre && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Tag className="h-4 w-4 text-gray-400" />
                  {media.genre}
                </div>
              )}
              {media.platform && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Monitor className="h-4 w-4 text-gray-400" />
                  {media.platform}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="mt-6">
              <p className="text-xs font-medium text-gray-500 mb-2">STATUS</p>
              <div className="flex flex-wrap gap-2">
                {["wishlist", "owned", "currently_using", "completed"].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    className={`transition-all ${
                      media.status === s ? "ring-2 ring-brand-500 ring-offset-1" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <StatusBadge status={s} />
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            {media.description && (
              <div className="mt-6">
                <p className="text-xs font-medium text-gray-500 mb-1">DESCRIPTION</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {media.description}
                </p>
              </div>
            )}

            {/* Notes */}
            {media.notes && (
              <div className="mt-4">
                <p className="text-xs font-medium text-gray-500 mb-1">PERSONAL NOTES</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap bg-amber-50 p-3 rounded-lg">
                  {media.notes}
                </p>
              </div>
            )}

            {/* Tags */}
            {media.tags?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium text-gray-500 mb-2">TAGS</p>
                <div className="flex flex-wrap gap-1.5">
                  {media.tags.map((tag: any) => (
                    <span key={tag.id} className="badge bg-brand-50 text-brand-700">
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* External Link */}
            {media.externalId && (
              <div className="mt-4">
                <a
                  href={`https://www.imdb.com/title/${media.externalId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-brand-600 hover:text-brand-700 flex items-center gap-1"
                >
                  View on IMDB <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
