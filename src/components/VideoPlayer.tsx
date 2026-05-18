import { ipfsUrl } from "@/lib/ipfs";

interface Props {
  ipfsHash: string;
}

export default function VideoPlayer({ ipfsHash }: Props) {
  return (
    <div className="rounded-xl overflow-hidden bg-black aspect-video w-full">
      <video
        src={ipfsUrl(ipfsHash)}
        controls
        className="w-full h-full object-contain"
        preload="metadata"
      />
    </div>
  );
}
