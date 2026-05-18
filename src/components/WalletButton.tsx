"use client";
import { useWallet } from "@/hooks/useWallet";

export default function WalletButton() {
  const { publicKey, connect, disconnect, isConnecting } = useWallet();

  if (publicKey) {
    return (
      <button
        onClick={disconnect}
        className="text-sm bg-hive-card border border-hive-muted px-4 py-2 rounded-lg hover:border-hive-primary transition"
      >
        {publicKey.slice(0, 4)}…{publicKey.slice(-4)}
      </button>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={isConnecting}
      className="text-sm bg-hive-primary text-hive-dark font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
    >
      {isConnecting ? "Connecting…" : "Connect Wallet"}
    </button>
  );
}
