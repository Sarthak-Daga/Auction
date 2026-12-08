"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export function AuctionHeader({ className = "" }: { className?: string }) {
  return (
    <header className={`absolute top-0 left-0 right-0 z-40 px-6 py-4 ${className}`}>
      <div className="max-w-[1920px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Left: Branding */}
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 flex-shrink-0">
              <Image
                src="/logos/m2ain.png"
                alt="MPL Logo"
                fill
                priority
                className="object-contain drop-shadow-[0_0_20px_rgba(212,168,67,0.5)]"
              />
            </div>
            <div>
              <h1 className="heading-display heading-lg text-white tracking-wider">
                MPL Season 4
              </h1>
              <p className="heading-display heading-sm text-gold tracking-widest">
                Player Auction
              </p>
            </div>
          </div>

          {/* Center: Live Indicator */}
          <motion.div
            className="flex items-center gap-3 px-4 py-2 bg-red-600/20 border border-red-500/40 rounded-full"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-red-500"
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-red-400 font-mono text-sm font-bold uppercase tracking-wider">
              Live Auction
            </span>
          </motion.div>

          {/* Right: Main Logo */}
          <div className="relative w-20 h-20 lg:w-24 lg:h-24 flex-shrink-0">
            <Image
              src="/logos/main.png"
              alt="Main Logo"
              fill
              priority
              className="object-contain drop-shadow-[0_0_30px_rgba(6,182,212,0.4)]"
            />
          </div>
        </div>
      </div>
    </header>
  );
}