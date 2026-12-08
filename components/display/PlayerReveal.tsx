"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { AuctionPlayer } from "@/lib/types";
import { PlayerPortrait } from "./PlayerPortrait";
import { PlayerInfo } from "./PlayerInfo";

interface PlayerRevealProps {
  player: AuctionPlayer | null;
  isVisible: boolean;
  onComplete: () => void;
}

export function PlayerReveal({ player, isVisible, onComplete }: PlayerRevealProps) {
  if (!player) return null;

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key={player.SNo}
          className="fixed inset-0 z-50 bg-bg-deep/95 backdrop-blur-sm flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onAnimationComplete={onComplete}
        >
          {/* Background decorative elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/5 blur-[150px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-electric-blue/5 blur-[100px]" />
          </div>

          <motion.div
            className="relative z-10 flex flex-col items-center gap-6"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Player Portrait with dramatic entrance */}
            <motion.div
              initial={{ y: 100, scale: 0.5, opacity: 0, rotateX: 15 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotateX: 0 }}
              transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <PlayerPortrait player={player} size="large" />
            </motion.div>

            {/* Player Info with staggered entrance */}
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
            >
              <PlayerInfo player={player} />
            </motion.div>

            {/* Base price highlight */}
            <motion.div
              className="px-8 py-3 bg-gradient-to-r from-gold/20 to-electric-blue/20 border border-gold/40 rounded-full"
              initial={{ y: 40, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.5, ease: "easeOut" }}
            >
              <span className="text-gold-light text-lg font-mono font-bold">
                Base Price: ₹{Number(player.BasePrice ?? 2000).toLocaleString("en-IN")}
              </span>
            </motion.div>

            {/* Tap to continue hint */}
            <motion.p
              className="text-secondary text-sm uppercase tracking-wider"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 0, 1],
              }}
              transition={{ delay: 1.2, duration: 1.5, repeat: Infinity }}
            >
              Tap anywhere to continue
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}