import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5">
        <span className="text-xl font-bold">Vi-Notes</span>
        <div className="flex gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm text-white/70 hover:text-white transition"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm bg-indigo-600 rounded-lg hover:bg-indigo-500 transition font-medium"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-2xl mx-auto">
        <span className="inline-block px-3 py-1 text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full mb-6">
          Open Source Writing Verification
        </span>

        <h1 className="text-5xl lg:text-6xl font-black leading-tight">
          Verify authentic writing with <span className="text-indigo-400">Vi-Notes</span>
        </h1>

        <p className="mt-6 text-lg text-white/50 leading-relaxed max-w-lg">
          Track keystroke behavior, detect AI-generated content, and generate
          authenticity reports — all in one platform.
        </p>

        <div className="mt-10 flex gap-4">
          <Link
            to="/register"
            className="px-6 py-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20"
          >
            Create Account
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 border border-white/10 rounded-lg font-semibold hover:bg-white/5 transition"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-sm text-white/25">
        Vi-Notes — Built for authenticity verification
      </footer>
    </div>
  );
}
