import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof Blob))
    return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const body = new FormData();
  body.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      pinata_api_key: process.env.PINATA_API_KEY!,
      pinata_secret_api_key: process.env.PINATA_SECRET_KEY!,
    },
    body,
  });

  if (!res.ok)
    return NextResponse.json({ error: `Pinata error: ${res.statusText}` }, { status: 502 });

  const data = await res.json();
  return NextResponse.json({ hash: data.IpfsHash });
}
