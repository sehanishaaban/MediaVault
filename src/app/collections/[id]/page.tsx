"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  Globe,
  Lock,
  Plus,
  Trash2,
  Loader2,
  X,
} from "lucide-react";
import { MediaCard } from "@/components/media-card";

export default function CollectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [collection, setCollection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [userMedia, setUserMedia] = useState<any[]>([]);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPublic, setEditPublic] = useState(false);

  const fetchCollection = async () => {
    const res = await fetch(`/api/collections/${params.id}`);
    if (!res.ok) {
      router.push("/collections");
      return;
    }
    const data = await res.json();
    setCollection(data.data);
    setEditName(data.data.name);
    setEditDesc(data.data.description || "");
    setEditPublic(data.data.isPublic);
    setLoading(false);
  };

  useEffect(() => {
    fetchCollection();
  }, [params.id]);

  const loadUserMedia = async () => {
    const res = await fetch("/api/media?limit=200");
    const data = await res.json();
    setUserMedia(data.data || []);
    setShowAdd(true);
  };

  const addItem = async (mediaId: string) => {
    await fetch(`/api/collections/${params.id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mediaId }),
    });
    fetchCollection();
  };

  const removeItem = async (mediaId: string) => {
    await fetch(`/api/collections/${params.id}/items`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mediaId }),
    });
    fetchCollection();
  };

  const saveEdit = async () => {
    await fetch(`/api/collections/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, description: editDesc, isPublic: editPublic }),
    });
    setEditing(false);
    fetchCollection();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!collection) return null;

  const existingMediaIds = new Set(collection.items.map((i: any) => i.media.id));
  const availableMedia = userMedia.filter((m) => !existingMediaIds.has(m.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/collections"
        className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Collections
      </Link>

      {/* Header */}
      {editing ? (
        <div className="card p-6 mb-6">
          <div className="space-y-4">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="input text-lg font-bold"
            />
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="input resize-y"
              rows={2}
            />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editPublic}
                onChange={(e) => setEditPublic(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-brand-600"
              />
              <span className="text-sm text-gray-700">Public collection</span>
            </label>
            <div className="flex gap-2">
              <button onClick={saveEdit} className="btn-primary btn-sm">
                Save
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary btn-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{collection.name}</h1>
              {collection.isPublic ? (
                <Globe className="h-4 w-4 text-green-500" />
              ) : (
                <Lock className="h-4 w-4 text-gray-400" />
              )}
            </div>
            {collection.description && (
              <p className="text-sm text-gray-500 mt-1">{collection.description}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {collection._count.items} item{collection._count.items !== 1 ? "s" : ""}
              {collection.user && ` by ${collection.user.name || collection.user.username}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setEditing(true)} className="btn-secondary btn-sm">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </button>
            <button onClick={loadUserMedia} className="btn-primary btn-sm">
              <Plus className="h-3.5 w-3.5" />
              Add Items
            </button>
          </div>
        </div>
      )}

      {/* Add Items Modal */}
      {showAdd && (
        <div className="card p-6 mb-6 border-brand-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Add items from your library</h3>
            <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          {availableMedia.length === 0 ? (
            <p className="text-sm text-gray-500">
              All your library items are already in this collection.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-64 overflow-y-auto">
              {availableMedia.map((media) => (
                <button
                  key={media.id}
                  onClick={() => addItem(media.id)}
                  className="text-left group"
                >
                  <div className="aspect-[3/4] rounded-lg bg-gray-100 overflow-hidden relative">
                    {media.coverImage ? (
                      <img
                        src={media.coverImage}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        {media.title}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-brand-600/0 group-hover:bg-brand-600/20 transition-colors flex items-center justify-center">
                      <Plus className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 truncate mt-1">{media.title}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collection Items */}
      {collection.items.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500">This collection is empty.</p>
          <button onClick={loadUserMedia} className="btn-primary mt-4">
            <Plus className="h-4 w-4" />
            Add Items
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {collection.items.map((item: any) => (
            <div key={item.id} className="relative group">
              <MediaCard media={item.media} />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  removeItem(item.media.id);
                }}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                title="Remove from collection"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
