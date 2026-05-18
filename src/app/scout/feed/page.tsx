"use client";
import { useState, useEffect } from "react";
import ProfileCard from "@/components/ProfileCard";
import { api } from "@/lib/api";
import type { AspirantProfile } from "@/types";

const SPORTS = ["All", "Football", "Basketball", "Tennis", "Athletics"];

export default function ScoutFeedPage() {
  const [filter, setFilter] = useState("All");
  const [profiles, setProfiles] = useState<AspirantProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .getProfiles(filter === "All" ? undefined : filter)
      .then(setProfiles)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Scout Feed</h1>
        <div className="flex gap-2 flex-wrap">
          {SPORTS.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-sm px-3 py-1 rounded-full border transition ${
                filter === s
                  ? "bg-hive-primary text-hive-dark border-hive-primary font-semibold"
                  : "border-hive-muted text-hive-muted hover:border-hive-primary hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-hive-muted text-center mt-20">Loading…</p>}
      {error && <p className="text-red-400 text-center mt-20">{error}</p>}
      {!loading && !error && profiles.length === 0 && (
        <p className="text-hive-muted text-center mt-20">No players found for this sport.</p>
      )}
      {!loading && !error && profiles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {profiles.map((p) => (
            <ProfileCard key={p.player_address} profile={p} />
          ))}
        </div>
      )}
    </div>
  );
}
