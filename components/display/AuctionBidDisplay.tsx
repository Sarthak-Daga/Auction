"use client";

import { motion } from "framer-motion";

interface AuctionBidDisplayProps {
  currentBid: number;
  basePrice: number;
  leadingTeam?: string;
  bidFinalized?: boolean;
  className?: string;
}

export function AuctionBidDisplay({
  currentBid,
  basePrice,
  leadingTeam,
  bidFinalized = false,
  className = "",
}: AuctionBidDisplayProps) {
  const isIncreased = currentBid > basePrice;
  const formattedBid = currentBid.toLocaleString();

  return (
    <div className={`bid-display ${className}`}>
      <div className="bid-label">Current Bid</div>

      <motion.div
        className={`bid-value text-mono ${bidFinalized ? "finalized" : ""}`}
        animate={{ scale: isIncreased ? [1, 1.02, 1] : 1 }}
        transition={{ duration: 0.5 }}
      >
        ₹{formattedBid}
      </motion.div>

      {leadingTeam && (
        <motion.div
          className="mt-4 flex items-center justify-center gap-2 text-gold-light"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="badge badge-gold text-xs">Leading</span>
          <span className="text-sm font-medium">{leadingTeam}</span>
        </motion.div>
      )}

      {!isIncreased && (
        <motion.p
          className="mt-2 text-secondary text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Opening bid • Base price ₹{basePrice.toLocaleString()}
        </motion.p>
      )}

      {bidFinalized && (
        <motion.div
          className="mt-4 flex items-center justify-center gap-2 text-emerald-400"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-medium uppercase tracking-wider">Bid Finalized</span>
        </motion.div>
      )}
    </div>
  );
}