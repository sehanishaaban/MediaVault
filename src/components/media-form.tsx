"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, X } from "lucide-react";

const MEDIA_TYPES = [
  { value: "movie", label: "Movie" },
  { value: "tv_show", label: "TV Show" },
  { value: "music", label: "Music" },
  { value: "game", label: "Game" },
  { value: "book", label: "Book" },
];

const STATUSES = [
  { value: "wishlist", label: "Wishlist" },
  { value: "owned", label: "Owned" },
  { value: "currently_using", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

interface MediaFormProps {
  initialData?: any;
  mode?: "create" | "edit";
}

export function MediaForm({ initialData, mode = "create" }: MediaFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [autoFilling, setAutoFilling] = useState(false);
  const [error, setError] = useState("");
  const [tagInput, setTagInput] = useState("");

  const [form, setForm] = useState({
    title: initialData?.title || "",
    type: initialData?.type || "movie",
    creator: initialData?.creator || "",
    releaseDate: initialData?.releaseDate || "",
    genre: initialData?.genre || "",
    description: initialData?.description || "",
    coverImage: initialData?.coverImage || "",
    rating: initialData?.rating?.toString() || "",
    status: initialData?.status || "wishlist",
    notes: initialData?.notes || "",
    platform: initialData?.platform || "",
    tags: initialData?.tags?.map((t: any) => t.name) || ([] as string[]),
  });

  const updateField = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag)) {
      updateField("tags", [...form.tags, tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    updateField(
      "tags",
      form.tags.filter((t: string) => t !== tag)
    );
  };

  const handleAutoFill = async () => {
    if (!form.title.trim()) return;
    setAutoFilling(true);
    try {
      const res = await fetch(
        `/api/ai/autofill?title=${encodeURIComponent(form.title)}&type=${form.type}`
      );
      const { data } = await res.json();
      if (data) {
        setForm((prev) => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(data).filter(([_, v]) => v != null && v !== "")
          ),
          // Keep user's existing tags and status
          tags: prev.tags,
          status: prev.status,
        }));
      }
    } catch {
      // Silently fail - auto-fill is optional
    } finally {
      setAutoFilling(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = mode === "edit" ? `/api/media/${initialData.id}` : "/api/media";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          rating: form.rating ? parseFloat(form.rating) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save");
      }

      const { data } = await res.json();
      router.push(`/library/${data.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          {error}
        </div>
      )}

      {/* Title + Auto-fill */}
      <div>
        <label className="label">Title *</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            className="input flex-1"
            placeholder="Enter title..."
            required
          />
          <button
            type="button"
            onClick={handleAutoFill}
            disabled={autoFilling || !form.title.trim()}
            className="btn-secondary whitespace-nowrap"
            title="AI Auto-fill details"
          >
            {autoFilling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Auto-fill
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Enter a title and click Auto-fill to fetch details automatically
        </p>
      </div>

      {/* Type + Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Type *</label>
          <select
            value={form.type}
            onChange={(e) => updateField("type", e.target.value)}
            className="input"
          >
            {MEDIA_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
            className="input"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Creator + Release Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Creator</label>
          <input
            type="text"
            value={form.creator}
            onChange={(e) => updateField("creator", e.target.value)}
            className="input"
            placeholder="Director, artist, developer..."
          />
        </div>
        <div>
          <label className="label">Release Date</label>
          <input
            type="text"
            value={form.releaseDate}
            onChange={(e) => updateField("releaseDate", e.target.value)}
            className="input"
            placeholder="YYYY or YYYY-MM-DD"
          />
        </div>
      </div>

      {/* Genre + Platform */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Genre</label>
          <input
            type="text"
            value={form.genre}
            onChange={(e) => updateField("genre", e.target.value)}
            className="input"
            placeholder="Action, Drama, RPG..."
          />
        </div>
        <div>
          <label className="label">Platform</label>
          <input
            type="text"
            value={form.platform}
            onChange={(e) => updateField("platform", e.target.value)}
            className="input"
            placeholder="PS5, PC, Vinyl, Kindle..."
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <label className="label">Rating (1-10)</label>
        <input
          type="number"
          value={form.rating}
          onChange={(e) => updateField("rating", e.target.value)}
          className="input w-32"
          min="1"
          max="10"
          step="0.5"
          placeholder="--"
        />
      </div>

      {/* Cover Image */}
      <div>
        <label className="label">Cover Image URL</label>
        <input
          type="url"
          value={form.coverImage}
          onChange={(e) => updateField("coverImage", e.target.value)}
          className="input"
          placeholder="https://..."
        />
        {form.coverImage && (
          <img
            src={form.coverImage}
            alt="Cover preview"
            className="mt-2 h-32 rounded-lg object-cover"
          />
        )}
      </div>

      {/* Description */}
      <div>
        <label className="label">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          className="input min-h-[100px] resize-y"
          placeholder="Plot summary, album description..."
          rows={3}
        />
      </div>

      {/* Notes */}
      <div>
        <label className="label">Personal Notes</label>
        <textarea
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
          className="input min-h-[80px] resize-y"
          placeholder="Your thoughts, where you left off..."
          rows={2}
        />
      </div>

      {/* Tags */}
      <div>
        <label className="label">Tags</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            className="input flex-1"
            placeholder="Add a tag and press Enter..."
          />
          <button type="button" onClick={addTag} className="btn-secondary">
            Add
          </button>
        </div>
        {form.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {form.tags.map((tag: string) => (
              <span
                key={tag}
                className="badge bg-gray-100 text-gray-700 gap-1"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "edit" ? "Save Changes" : "Add to Library"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
