import Link from "next/link";
import { Library, Shield, Share2, Sparkles, Film, Music, Gamepad2, BookOpen } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-purple-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <div className="flex justify-center gap-3 mb-6">
            {[Film, Music, Gamepad2, BookOpen].map((Icon, i) => (
              <div
                key={i}
                className="h-12 w-12 rounded-xl bg-white shadow-md flex items-center justify-center"
              >
                <Icon className="h-6 w-6 text-brand-600" />
              </div>
            ))}
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 tracking-tight">
            Your Media,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600">
              Organized
            </span>
          </h1>
          <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
            Track your movies, music, games, books, and TV shows in one place.
            Rate, organize into collections, and share with friends.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register" className="btn-primary text-base px-8 py-3">
              Get Started Free
            </Link>
            <Link href="/login" className="btn-secondary text-base px-8 py-3">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Everything you need to manage your collection
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Library,
                title: "Full Media Library",
                desc: "Track movies, music, games, books, and TV shows with rich metadata, ratings, and personal notes.",
              },
              {
                icon: Sparkles,
                title: "AI-Powered Insights",
                desc: "Get smart recommendations, auto-fill details, and collection analytics powered by AI.",
              },
              {
                icon: Share2,
                title: "Shareable Collections",
                desc: "Create curated collections and share your public profile with friends and the community.",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                desc: "Your data stays yours. Control what's public and what's private with granular settings.",
              },
            ].map((feature, i) => (
              <div key={i} className="card p-6 hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-brand-50 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-brand-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Start tracking your collection today
          </h2>
          <p className="text-gray-600 mb-8">
            Join MediaVault and never lose track of what you&apos;ve watched, played, read, or listened to.
          </p>
          <Link href="/register" className="btn-primary text-base px-8 py-3">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          MediaVault &mdash; Personal Media Collection Tracker
        </div>
      </footer>
    </div>
  );
}
