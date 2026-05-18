"use client";
import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { getProfile, updateProfile, submitTransaction } from "@/lib/contract";
import { uploadToPinata } from "@/lib/ipfs";
import { signTx } from "@/lib/wallet";
import { NETWORK_PASSPHRASE } from "@/lib/network";
import VideoPlayer from "@/components/VideoPlayer";
import type { AspirantProfile } from "@/types";
import Link from "next/link";

export default function DashboardPage() {
  const { publicKey, connect } = useWallet();
  const [profile, setProfile] = useState<AspirantProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [newVideo, setNewVideo] = useState<File | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    if (!publicKey) return;
    setLoading(true);
    getProfile(publicKey)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [publicKey]);

  async function handleUpdateVideo() {
    if (!publicKey || !newVideo) return;
    setUpdating(true);
    setUpdateError("");
    try {
      const hash = await uploadToPinata(newVideo);
      const tx = await updateProfile(publicKey, hash);
      const signedXdr = await signTx(tx.toXDR(), NETWORK_PASSPHRASE);
      await submitTransaction(signedXdr);
      setProfile((p) => (p ? { ...p, video_ipfs_hash: hash } : p));
      setNewVideo(null);
    } catch (err: unknown) {
      setUpdateError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdating(false);
    }
  }

  if (!publicKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-hive-muted">Connect your wallet to view your dashboard.</p>
        <button onClick={connect} className="bg-hive-primary text-hive-dark font-semibold px-6 py-3 rounded-lg">
          Connect Wallet
        </button>
      </div>
    );
  }

  if (loading) return <p className="text-center mt-20 text-hive-muted">Loading profile…</p>;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-hive-muted">No profile found.</p>
        <Link href="/player/register" className="bg-hive-primary text-hive-dark font-semibold px-6 py-3 rounded-lg">
          Register Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col gap-8">
      <h1 className="text-3xl font-bold">My Dashboard</h1>
      <div className="bg-hive-card rounded-xl p-6 flex flex-col gap-2">
        <p className="text-hive-muted text-sm">Wallet</p>
        <p className="font-mono text-sm break-all">{profile.player_address}</p>
        <div className="flex gap-6 mt-2 text-sm">
          <span><span className="text-hive-muted">Sport: </span>{profile.sport}</span>
          <span><span className="text-hive-muted">Position: </span>{profile.position}</span>
          <span><span className="text-hive-muted">Age: </span>{profile.age}</span>
        </div>
      </div>
      {profile.video_ipfs_hash && <VideoPlayer ipfsHash={profile.video_ipfs_hash} />}
      <div className="flex flex-col gap-3">
        <p className="text-sm text-hive-muted">Update highlight video</p>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setNewVideo(e.target.files?.[0] ?? null)}
          className="text-sm text-hive-muted"
        />
        {updateError && <p className="text-red-400 text-sm">{updateError}</p>}
        <button
          onClick={handleUpdateVideo}
          disabled={!newVideo || updating}
          className="bg-hive-primary text-hive-dark font-semibold py-2 px-6 rounded-lg hover:opacity-90 transition disabled:opacity-50 self-start"
        >
          {updating ? "Updating…" : "Update Video"}
        </button>
      </div>
    </div>
  );
}
