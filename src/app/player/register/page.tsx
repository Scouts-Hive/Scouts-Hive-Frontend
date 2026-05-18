"use client";
import { useState, FormEvent } from "react";
import { useWallet } from "@/hooks/useWallet";
import { registerProfile, submitTransaction } from "@/lib/contract";
import { uploadToPinata } from "@/lib/ipfs";
import { signTx } from "@/lib/wallet";
import { NETWORK_PASSPHRASE } from "@/lib/network";

export default function RegisterPage() {
  const { publicKey, connect } = useWallet();
  const [sport, setSport] = useState("");
  const [position, setPosition] = useState("");
  const [age, setAge] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!publicKey) return;
    try {
      setStatus("uploading");
      const ipfsHash = videoFile ? await uploadToPinata(videoFile) : "";
      setStatus("submitting");
      const tx = await registerProfile(publicKey, sport, position, Number(age), ipfsHash);
      const signedXdr = await signTx(tx.toXDR(), NETWORK_PASSPHRASE);
      await submitTransaction(signedXdr);
      setStatus("done");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }

  if (!publicKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-hive-muted">Connect your wallet to register a profile.</p>
        <button onClick={connect} className="bg-hive-primary text-hive-dark font-semibold px-6 py-3 rounded-lg">
          Connect Wallet
        </button>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-2xl font-bold text-hive-primary">Profile Registered! 🎉</p>
        <p className="text-hive-muted">Your on-chain profile is live.</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Register Profile</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="block text-sm text-hive-muted mb-1">Sport</label>
          <input
            required
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            placeholder="e.g. Football"
            className="w-full bg-hive-card border border-hive-muted rounded-lg px-4 py-2 text-white focus:outline-none focus:border-hive-primary"
          />
        </div>
        <div>
          <label className="block text-sm text-hive-muted mb-1">Position</label>
          <input
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="e.g. Midfielder"
            className="w-full bg-hive-card border border-hive-muted rounded-lg px-4 py-2 text-white focus:outline-none focus:border-hive-primary"
          />
        </div>
        <div>
          <label className="block text-sm text-hive-muted mb-1">Age</label>
          <input
            required
            type="number"
            min={14}
            max={50}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full bg-hive-card border border-hive-muted rounded-lg px-4 py-2 text-white focus:outline-none focus:border-hive-primary"
          />
        </div>
        <div>
          <label className="block text-sm text-hive-muted mb-1">Highlight Video</label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
            className="w-full text-hive-muted text-sm"
          />
        </div>
        {status === "error" && <p className="text-red-400 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={status === "uploading" || status === "submitting"}
          className="bg-hive-primary text-hive-dark font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {status === "uploading"
            ? "Uploading video…"
            : status === "submitting"
            ? "Submitting…"
            : "Register On-Chain"}
        </button>
      </form>
    </div>
  );
}
