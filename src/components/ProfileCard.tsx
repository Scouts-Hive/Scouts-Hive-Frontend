import Link from "next/link";
import type { AspirantProfile } from "@/types";

interface Props {
  profile: AspirantProfile;
}

export default function ProfileCard({ profile }: Props) {
  const short = `${profile.player_address.slice(0, 4)}…${profile.player_address.slice(-4)}`;

  return (
    <div className="bg-hive-card rounded-xl p-5 flex flex-col gap-3 border border-hive-muted hover:border-hive-primary transition">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-white">{short}</p>
          <p className="text-hive-muted text-sm">
            {profile.sport} · {profile.position} · Age {profile.age}
          </p>
        </div>
        <span className="text-xs bg-hive-primary text-hive-dark px-2 py-1 rounded-full font-medium">
          {profile.sport}
        </span>
      </div>
      <Link
        href={`/scout/player/${profile.player_address}`}
        className="text-hive-primary text-sm hover:underline"
      >
        View Profile →
      </Link>
    </div>
  );
}
