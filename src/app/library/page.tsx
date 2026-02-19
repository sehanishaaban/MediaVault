"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Filter,
  Loader2,
  Library,
  Download,
  Upload,
  Grid3X3,
  List,
} from "lucide-react";
import { MediaCard } from "@/components/media-card";
import { StatusBadge } from "@/components/status-badge";

const TYPES = [
  { value: "", label: "All Types" },
  { value: "movie", label: "Movies" },
  { value: "tv_show", label: "TV Shows" },
  { value: "music", label: "Music" },
  { value: "game", label: "Games" },
  { value: "book", label: "Books" },
];

const STATUSES = [
  { value: "", label: "All Statuses" },
  { value: "owned", label: "Owned" },
  { value: "wishlist", label: "Wishlist" },
  { value: "currently_using", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

const SORTS = [
  { value: "updatedAt", label: "Last Updated" },
  { value: "createdAt", label: "Date Added" },
  { value: "title", label: "Title" },
  { value: "rating", label: "Rating" },
];

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-8 w-8 animate-spin text-brand-600" /></div>}>
      <LibraryContent />
    </Suspense>
  );
}

function LibraryContent() {
  const searchParams = useSearchParams();
  const [media, setMedia] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "list">("grid");

  const [filters, setFilters] = useState({
    type: searchParams.get("type") || "",
    status: searchParams.get("status") || "",
    sort: "updatedAt",
    order: "desc" as "asc" | "desc",
  });

  const fetchMedia = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.status) params.set("status", filters.status);
    params.set("sort", filters.sort);
    params.set("order", filters.order);

    const res = await fetch(`/api/media?${params}`);
    const data = await res.json();
    setMedia(data.data || []);
    setTotal(data.total || 0);
    setLoading(false);
  };

  useEffect(() => {
    fetchMedia();
  }, [filters]);

  const handleExport = async () => {
    const res = await fetch("/api/export");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `media-collection-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const items = JSON.parse(text);
        const res = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(items),
        });
        const data = await res.json();
        alert(`Imported ${data.data.imported} items (${data.data.skipped} skipped)`);
        fetchMedia();
      } catch {
        alert("Invalid JSON file");
      }
    };
    input.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Library</h1>
          <p className="text-sm text-gray-500">{total} items in your collection</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-ghost btn-sm" title="Export collection">
            <Download className="h-4 w-4" />
          </button>
          <button onClick={handleImport} className="btn-ghost btn-sm" title="Import collection">
            <Upload className="h-4 w-4" />
          </button>
          <Link href="/library/add" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Media
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <Filter className="h-4 w-4 text-gray-400 hidden sm:block" />
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="input w-full sm:w-auto"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input w-full sm:w-auto"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="input w-full sm:w-auto"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              setFilters({ ...filters, order: filters.order === "asc" ? "desc" : "asc" })
            }
            className="btn-ghost btn-sm"
          >
            {filters.order === "asc" ? "A-Z" : "Z-A"}
          </button>
          <div className="sm:ml-auto flex items-center gap-1">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded ${view === "grid" ? "bg-gray-100" : ""}`}
            >
              <Grid3X3 className="h-4 w-4 text-gray-600" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-1.5 rounded ${view === "list" ? "bg-gray-100" : ""}`}
            >
              <List className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        </div>
      ) : media.length === 0 ? (
        <div className="card p-12 text-center">
          <Library className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filters.type || filters.status ? "No items match your filters" : "Your library is empty"}
          </h3>
          <p className="text-sm text-gray-500 mb-6">
            {filters.type || filters.status
              ? "Try adjusting your filters"
              : "Start by adding some media to your collection"}
          </p>
          {!filters.type && !filters.status && (
            <Link href="/library/add" className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Your First Item
            </Link>
          )}
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {media.map((item) => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {media.map((item) => (
            <Link
              key={item.id}
              href={`/library/${item.id}`}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="h-16 w-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                {item.coverImage ? (
                  <img src={item.coverImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                    N/A
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900 truncate">{item.title}</p>
                <p className="text-xs text-gray-500 truncate">
                  {item.creator} {item.releaseDate && `(${item.releaseDate})`}
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-3">
                <span className="badge bg-gray-100 text-gray-600 capitalize text-xs">
                  {item.type.replace("_", " ")}
                </span>
                <StatusBadge status={item.status} size="sm" />
                {item.rating && (
                  <span className="text-xs text-gray-500">{item.rating}/10</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
