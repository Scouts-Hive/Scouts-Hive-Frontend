"use client";
import Link from "next/link";
import WalletButton from "./WalletButton";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-hive-card">
      <Link href="/" className="text-xl font-bold text-hive-primary">
        🐝 Scouts Hive
      </Link>
      <div className="flex items-center gap-6 text-sm text-hive-muted">
        <Link href="/scout/feed" className="hover:text-white transition">
          Scout Feed
        </Link>
        <Link href="/player/dashboard" className="hover:text-white transition">
          Dashboard
        </Link>
        <WalletButton />
      </div>
    </nav>
  );
}
