"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  FolderOpen,
  Globe,
  Lock,
  Loader2,
  Trash2,
} from "lucide-react";

export default function CollectionsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPublic, setNewPublic] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchCollections = async () => {
    const res = await fetch("/api/collections");
    const data = await res.json();
    setCollections(data.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, description: newDesc, isPublic: newPublic }),
    });
    setNewName("");
    setNewDesc("");
    setNewPublic(false);
    setShowCreate(false);
    setCreating(false);
    fetchCollections();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this collection? Media items won't be deleted.")) return;
    await fetch(`/api/collections/${id}`, { method: "DELETE" });
    fetchCollections();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Collections</h1>
          <p className="text-sm text-gray-500">Organize your media into curated lists</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Collection
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Collection</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Name *</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="input"
                placeholder="e.g. Best of 2024, Must-Play RPGs..."
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="input resize-y"
                rows={2}
                placeholder="What's this collection about?"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newPublic}
                onChange={(e) => setNewPublic(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm text-gray-700">
                Make this collection public (visible on your profile)
              </span>
            </label>
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="btn-primary">
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Collections List */}
      {collections.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No collections yet</h3>
          <p className="text-sm text-gray-500 mb-6">
            Create collections to organize your media into curated lists
          </p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Your First Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col) => (
            <div key={col.id} className="card overflow-hidden hover:shadow-md transition-shadow">
              {/* Preview thumbnails */}
              <div className="h-32 bg-gray-100 grid grid-cols-4 gap-px overflow-hidden">
                {col.items.slice(0, 4).map((item: any, i: number) => (
                  <div key={i} className="bg-gray-200">
                    {item.media.coverImage ? (
                      <img
                        src={item.media.coverImage}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        {item.media.title[0]}
                      </div>
                    )}
                  </div>
                ))}
                {Array.from({ length: Math.max(0, 4 - col.items.length) }).map((_, i) => (
                  <div key={`empty-${i}`} className="bg-gray-100" />
                ))}
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/collections/${col.id}`}
                    className="text-base font-semibold text-gray-900 hover:text-brand-600 transition-colors"
                  >
                    {col.name}
                  </Link>
                  <div className="flex items-center gap-1">
                    {col.isPublic ? (
                      <span title="Public"><Globe className="h-3.5 w-3.5 text-green-500" /></span>
                    ) : (
                      <span title="Private"><Lock className="h-3.5 w-3.5 text-gray-400" /></span>
                    )}
                    <button
                      onClick={() => handleDelete(col.id)}
                      className="p-1 hover:text-red-500 text-gray-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {col.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{col.description}</p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {col._count.items} item{col._count.items !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
