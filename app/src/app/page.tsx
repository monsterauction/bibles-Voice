import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#2a1810] flex flex-col items-center justify-center p-4">
      {/* Main Content */}
      <div className="text-center max-w-2xl">
        {/* Decorative element */}
        <div className="text-[#c9a227] text-6xl mb-6 opacity-60">❦</div>

        {/* Title */}
        <h1
          className="text-4xl md:text-6xl font-serif mb-4"
          style={{
            color: "#c9a227",
            textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
          }}
        >
          My Spoken Pages
        </h1>

        {/* Tagline */}
        <p
          className="text-xl md:text-2xl font-serif italic mb-8"
          style={{ color: "#d4c4a8" }}
        >
          Your pages, spoken to you
        </p>

        {/* Decorative divider */}
        <div
          className="mx-auto w-48 h-0.5 mb-8"
          style={{
            background: "linear-gradient(90deg, transparent, #c9a227, transparent)",
          }}
        />

        {/* Description */}
        <p className="text-lg font-serif mb-12" style={{ color: "#8b7355" }}>
          Experience the joy of literature read aloud with natural, human-like voices.
          Upload any text and let your books come alive.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/library"
            className="px-8 py-4 rounded font-serif text-lg transition-all hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #c9a227, #a08020)",
              color: "#1a120b",
              border: "2px solid #c9a227",
              boxShadow: "0 4px 20px rgba(201, 162, 39, 0.3)",
            }}
          >
            Enter Library
          </Link>

          <Link
            href="/register"
            className="px-8 py-4 rounded font-serif text-lg transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #3d2c1f, #2d1f15)",
              color: "#c9a227",
              border: "1px solid rgba(201, 162, 39, 0.5)",
            }}
          >
            Create Account
          </Link>
        </div>
      </div>

      {/* Features Preview */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        {[
          {
            icon: "🎙️",
            title: "50+ Voices",
            description: "Natural AI voices including emotion-aware narration",
          },
          {
            icon: "🛒",
            title: "Voice Marketplace",
            description: "Buy premium voices from professional actors",
          },
          {
            icon: "🧠",
            title: "Emotion AI",
            description: "Voices adapt to the mood of your story",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="p-6 rounded-lg text-center"
            style={{
              background: "rgba(45, 31, 21, 0.5)",
              border: "1px solid rgba(201, 162, 39, 0.2)",
            }}
          >
            <div className="text-4xl mb-3">{feature.icon}</div>
            <h3 className="text-lg font-serif mb-2" style={{ color: "#c9a227" }}>
              {feature.title}
            </h3>
            <p className="text-sm font-serif" style={{ color: "#8b7355" }}>
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      {/* Footer decoration */}
      <div className="mt-16 text-[#c9a227] text-4xl opacity-40 rotate-180">❦</div>
    </div>
  );
}
