"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function Home() {
  return (
    <div className="auction-screen flex flex-col items-center justify-center">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-royal-blue/20 blur-[200px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-gold/10 blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-electric-blue/10" />
      </div>

      <main className="relative z-10 flex flex-col items-center gap-12 px-6 py-16">
        {/* Logo */}
        <motion.div
          className="relative w-28 h-28 lg:w-36 lg:h-36"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <img
            src="/logos/main.png"
            alt="MPL Logo"
            className="w-full h-full object-contain drop-shadow-[0_0_40px_rgba(212,168,67,0.3)]"
          />
          {/* Glow ring */}
          <motion.div
            className="absolute inset-0 border-2 border-gold/30 rounded-full"
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.2, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        </motion.div>

        {/* Title */}
        <motion.div
          className="text-center"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
        >
          <h1 className="heading-display heading-xl lg:heading-5xl text-white mb-3">
            MPL Season 4
          </h1>
          <p className="heading-display heading-sm lg:heading-lg text-gold tracking-widest mb-2">
            Player Auction
          </p>
          <p className="text-secondary text-lg max-w-md mx-auto">
            Professional cricket auction management system for live bidding,
            team management, and real-time display synchronization.
          </p>
        </motion.div>

        {/* Mode Selection Cards */}
        <motion.div
          className="flex flex-col sm:flex-row gap-6 w-full max-w-4xl"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
        >
          {/* Controller Mode Card */}
          <Link
            href="/controller"
            className="relative group card-elevated panel-spacious flex flex-col items-center text-center p-8 lg:p-10 min-h-[320px] w-full transition-all duration-300 hover:border-electric-blue hover:shadow-glow-blue"
          >
            <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-electric-blue/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <svg
                className="w-8 h-8 lg:w-10 lg:h-10 text-electric-blue"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>

            <h2 className="heading-lg text-white mb-2">Controller Mode</h2>
            <p className="text-secondary text-base mb-6 max-w-sm">
              Full auction control room: search players, manage bids, finalize
              prices, award players to teams, and oversee the complete auction
              flow.
            </p>

            <div className="flex flex-col gap-2 text-xs text-muted mb-6 w-full max-w-xs">
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-electric-blue" />
                <span>Live bid management</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-gold" />
                <span>Team balance tracking</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Export results to Excel</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                <span>Import registrations & stats</span>
              </div>
            </div>

            <span className="btn btn-primary w-full mt-auto group-hover:scale-105 transition-transform">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
              Open Controller
            </span>
          </Link>

          {/* Display Mode Card */}
          <Link
            href="/display"
            className="relative group card-elevated panel-spacious flex flex-col items-center text-center p-8 lg:p-10 min-h-[320px] w-full transition-all duration-300 hover:border-gold hover:shadow-glow-gold"
          >
            <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-gold/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg
                className="w-8 h-8 lg:w-10 lg:h-10 text-gold"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>

            <h2 className="heading-lg text-white mb-2">Display Mode</h2>
            <p className="text-secondary text-base mb-6 max-w-sm">
              Broadcast-quality auction display for projectors and large
              screens: player portraits, live bid amounts, team rosters,
              statistics panels, and sponsor marquee.
            </p>

            <div className="flex flex-col gap-2 text-xs text-muted mb-6 w-full max-w-xs">
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-gold" />
                <span>Player reveal animation</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-electric-blue" />
                <span>Batting & bowling stats</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Team squad visualization</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-2 bg-black/30 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                <span>Sponsor logo marquee</span>
              </div>
            </div>

            <span className="btn btn-gold w-full mt-auto group-hover:scale-105 transition-transform">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Open Display
            </span>
          </Link>
        </motion.div>

        <Link href="/captains/controller" className="btn btn-gold btn-lg">
          View captains
        </Link>

        {/* Status Indicators */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-4 lg:gap-8 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <div className="flex items-center gap-2 px-4 py-2 bg-black/40 border border-white/10 rounded-full">
            <span className="w-2 h-2 rounded-full bg-electric-blue animate-pulse" />
            <span className="text-secondary">Real-time Sync</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-black/40 border border-white/10 rounded-full">
            <span className="w-2 h-2 rounded-full bg-gold" />
            <span className="text-secondary">Broadcast Ready</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-black/40 border border-white/10 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-secondary">Local Storage</span>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-0 left-0 right-0 p-6 flex items-center justify-between">
        <p className="text-muted text-xs">MPL Season 4 Auction System</p>
        <p className="text-muted text-xs">
          Built with Next.js 16 · React 19 · Tailwind CSS 4
        </p>
      </footer>
    </div>
  );
}
