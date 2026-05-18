"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getProfile, initiateContact, hasContacted, isVerifiedScout, submitTransaction } from "@/lib/contract";
import { signTx } from "@/lib/wallet";
import { NETWORK_PASSPHRASE } from "@/lib/network";
import { useWallet } from "@/hooks/useWallet";
import VideoPlayer from "@/components/VideoPlayer";
import type { AspirantProfile } from "@/types";

export default function ScoutPlayerPage() {
  const { address } = useParams<{ address: string }>();
  const { publicKey, connect } = useWallet();
  const [profile, setProfile] = useState<AspirantProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [contacted, setContacted] = useState(false);
  const [contacting, setContacting] = useState(false);
  const [isScout, setIsScout] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile(address)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [address]);

  useEffect(() => {
    if (!publicKey) return;
    Promise.all([
      hasContacted(publicKey, address).catch(() => false),
      isVerifiedScout(publicKey).catch(() => false),
    ]).then(([contacted, verified]) => {
      setContacted(contacted);
      setIsScout(verified);
    });
  }, [publicKey, address]);

  async function handleContact() {
    if (!publicKey) return;
    setContacting(true);
    setError("");
    try {
      const tx = await initiateContact(publicKey, address);
      const signedXdr = await signTx(tx.toXDR(), NETWORK_PASSPHRASE);
      await submitTransaction(signedXdr);
      setContacted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Contact failed");
    } finally {
      setContacting(false);
    }
  }

  if (loading) return <p className="text-center mt-20 text-hive-muted">Loading…</p>;
  if (!profile) return <p className="text-center mt-20 text-hive-muted">Profile not found.</p>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{profile.sport} · {profile.position}</h1>
          <p className="text-hive-muted text-sm mt-1">Age {profile.age}</p>
          <p className="font-mono text-xs text-hive-muted mt-1 break-all">{profile.player_address}</p>
        </div>
        <span className="bg-hive-primary text-hive-dark text-sm font-semibold px-3 py-1 rounded-full">
          {profile.sport}
        </span>
      </div>

      {profile.video_ipfs_hash && <VideoPlayer ipfsHash={profile.video_ipfs_hash} />}

      <div className="bg-hive-card rounded-xl p-5 flex flex-col gap-3">
        <p className="text-sm text-hive-muted">
          Initiating contact records a cryptographic handshake on-chain and deducts the contact fee.
        </p>
        {error && <p className="text-red-400 text-sm">{error}</p>}

        {!publicKey ? (
          <button onClick={connect} className="bg-hive-primary text-hive-dark font-semibold py-2 px-6 rounded-lg self-start">
            Connect Wallet to Contact
          </button>
        ) : isScout === false ? (
          <p className="text-yellow-400 text-sm">
            ⚠ Your wallet does not hold a Scout Pass. Contact your administrator to get verified.
          </p>
        ) : contacted ? (
          <p className="text-green-400 font-semibold">✓ Contact initiated on-chain</p>
        ) : (
          <button
            onClick={handleContact}
            disabled={contacting || isScout === null}
            className="bg-hive-primary text-hive-dark font-semibold py-2 px-6 rounded-lg hover:opacity-90 transition disabled:opacity-50 self-start"
          >
            {contacting ? "Initiating…" : "Initiate Contact"}
          </button>
        )}
      </div>
    </div>
  );
}
