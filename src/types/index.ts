export interface AspirantProfile {
  player_address: string;
  sport: string;
  position: string;
  age: number;
  video_ipfs_hash: string;
}

export interface ContactRecord {
  scout: string;
  player: string;
  timestamp: number;
}

export type NetworkType = "testnet" | "mainnet";
