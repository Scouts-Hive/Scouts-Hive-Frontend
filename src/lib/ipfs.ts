const GATEWAY =
  process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://gateway.pinata.cloud";

export function ipfsUrl(hash: string): string {
  return `${GATEWAY}/ipfs/${hash}`;
}

/** Upload via the internal /api/upload route so Pinata keys stay server-side. */
export async function uploadToPinata(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/api/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`);
  const data = await res.json();
  return data.hash as string;
}
