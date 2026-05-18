import type { AspirantProfile } from "@/types";

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export const api = {
  /** GET /profiles?sport= */
  getProfiles(sport?: string): Promise<AspirantProfile[]> {
    const q = sport ? `?sport=${encodeURIComponent(sport)}` : "";
    return get(`/profiles${q}`);
  },

  /** GET /profiles/:address */
  getProfile(address: string): Promise<AspirantProfile> {
    return get(`/profiles/${address}`);
  },

  /** GET /contacts/:scout */
  getContacts(scout: string): Promise<{ player: string; timestamp: number }[]> {
    return get(`/contacts/${scout}`);
  },

  /** GET /spotlights */
  getSpotlights(): Promise<AspirantProfile[]> {
    return get("/spotlights");
  },

  /** POST /spotlight */
  submitSpotlight(player: string, txHash: string): Promise<void> {
    return post("/spotlight", { player, txHash });
  },
};
