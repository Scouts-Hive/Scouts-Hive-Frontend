"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getProfile } from "@/lib/contract";
import VideoPlayer from "@/components/VideoPlayer";
import type { AspirantProfile } from "@/types";

export default function PlayerProfilePage() {
  const { address } = useParams<{ address: string }>();
  const [profile, setProfile] = useState<AspirantProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile(address)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [address]);

  if (loading) return <p className="text-center mt-20 text-hive-muted">Loading…</p>;
  if (!profile) return <p className="text-center mt-20 text-hive-muted">Profile not found.</p>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{profile.sport} · {profile.position}</h1>
          <p className="text-hive-muted text-sm mt-1">Age {profile.age}</p>
        </div>
        <span className="bg-hive-primary text-hive-dark text-sm font-semibold px-3 py-1 rounded-full">
          {profile.sport}
        </span>
      </div>
      <p className="font-mono text-xs text-hive-muted break-all">{profile.player_address}</p>
      {profile.video_ipfs_hash && <VideoPlayer ipfsHash={profile.video_ipfs_hash} />}
    </div>
  );
}
