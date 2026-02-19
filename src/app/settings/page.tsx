"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Save, ExternalLink } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => setProfile(data.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profile.name,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        isPublic: profile.isPublic,
      }),
    });

    if (res.ok) {
      setMessage("Profile updated successfully");
    } else {
      setMessage("Failed to update profile");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      <form onSubmit={handleSave} className="card p-6 space-y-6">
        {message && (
          <div
            className={`text-sm rounded-lg p-3 ${
              message.includes("success")
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <div>
          <label className="label">Email</label>
          <input type="email" value={profile?.email || ""} className="input bg-gray-50" disabled />
          <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="label">Username</label>
          <input
            type="text"
            value={profile?.username || ""}
            className="input bg-gray-50"
            disabled
          />
          <a
            href={`/u/${profile?.username}`}
            className="text-xs text-brand-600 flex items-center gap-1 mt-1"
          >
            View public profile <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div>
          <label className="label">Display Name</label>
          <input
            type="text"
            value={profile?.name || ""}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="input"
            placeholder="Your display name"
          />
        </div>

        <div>
          <label className="label">Bio</label>
          <textarea
            value={profile?.bio || ""}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="input resize-y"
            rows={3}
            placeholder="Tell people about your media taste..."
          />
        </div>

        <div>
          <label className="label">Avatar URL</label>
          <input
            type="url"
            value={profile?.avatarUrl || ""}
            onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
            className="input"
            placeholder="https://..."
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={profile?.isPublic ?? true}
            onChange={(e) => setProfile({ ...profile, isPublic: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm text-gray-700">
            Make my profile public (others can see your stats and public collections)
          </span>
        </label>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </button>
      </form>
    </div>
  );
}
