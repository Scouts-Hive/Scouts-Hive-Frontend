import Link from "next/link";

export default function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[80vh] gap-6 px-4 text-center">
      <h1 className="text-5xl font-bold text-hive-primary">Scouts Hive</h1>
      <p className="text-hive-muted max-w-xl text-lg">
        Decentralized talent scouting. Publish your highlights on-chain. Get discovered by verified scouts.
      </p>
      <div className="flex gap-4 mt-4">
        <Link
          href="/player/register"
          className="bg-hive-primary text-hive-dark font-semibold px-6 py-3 rounded-lg hover:opacity-90 transition"
        >
          I&apos;m a Player
        </Link>
        <Link
          href="/scout/feed"
          className="border border-hive-primary text-hive-primary font-semibold px-6 py-3 rounded-lg hover:bg-hive-primary hover:text-hive-dark transition"
        >
          I&apos;m a Scout
        </Link>
      </div>
    </section>
  );
}
