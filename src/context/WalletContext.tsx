"use client";
import { createContext, useState, useCallback, useEffect, ReactNode } from "react";
import { connectWallet, checkFreighterInstalled } from "@/lib/wallet";
import { getPublicKey } from "@stellar/freighter-api";

interface WalletContextType {
  publicKey: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnecting: boolean;
  error: string | null;
}

export const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore session if Freighter is already connected
  useEffect(() => {
    checkFreighterInstalled().then((installed) => {
      if (!installed) return;
      getPublicKey().then((res) => {
        if (!res.error && res.publicKey) setPublicKey(res.publicKey);
      });
    });
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const key = await connectWallet();
      setPublicKey(key);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setPublicKey(null);
    setError(null);
  }, []);

  return (
    <WalletContext.Provider value={{ publicKey, connect, disconnect, isConnecting, error }}>
      {children}
    </WalletContext.Provider>
  );
}
