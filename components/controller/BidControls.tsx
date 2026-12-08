"use client";

import { motion } from "framer-motion";

interface BidControlsProps {
  increment: number;
  onIncrementChange: (value: number) => void;
  currentBid: number;
  onIncreaseBid: () => void;
  onFinalizeBid: () => void;
  onMarkUnsold: () => void;
  bidFinalized: boolean;
  currentPlayer: any | null;
  className?: string;
}

export function BidControls({
  increment,
  onIncrementChange,
  currentBid,
  onIncreaseBid,
  onFinalizeBid,
  onMarkUnsold,
  bidFinalized,
  currentPlayer,
  className = "",
}: BidControlsProps) {
  return (
    <div className={`card panel ${className}`}>
      <h3 className="heading-sm text-gold mb-4">Bid Controls</h3>

      {/* Bid Increment */}
      <div className="mb-4">
        <label className="label">Bid Increment (₹)</label>
        <input
          type="number"
          value={increment}
          onChange={(e) => onIncrementChange(Number(e.target.value) || 0)}
          className="input w-40"
          min="100"
          max="100000"
          step="100"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={onIncreaseBid}
          disabled={bidFinalized || !currentPlayer}
          className={`btn btn-primary flex-1 min-w-[140px] ${bidFinalized ? "opacity-40 cursor-not-allowed" : ""}`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Increase Bid
          </span>
          <span className="text-xs opacity-80">+₹{increment.toLocaleString()}</span>
        </button>

        <button
          onClick={onFinalizeBid}
          disabled={bidFinalized || !currentPlayer}
          className={`btn btn-success flex-1 min-w-[140px] ${bidFinalized ? "opacity-40 cursor-not-allowed" : ""}`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Finalize Bid
          </span>
        </button>

        <button
          onClick={onMarkUnsold}
          disabled={!currentPlayer}
          className="btn btn-danger flex-1 min-w-[120px]"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Unsold
          </span>
        </button>
      </div>

      {/* Reveal Auction Button */}
      

      {/* Status Indicator */}
      {bidFinalized && (
        <motion.div
          className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center gap-2 text-emerald-400"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">Bid finalized — Select a team to award</span>
        </motion.div>
      )}

      {!bidFinalized && currentPlayer && currentBid > currentPlayer.BasePrice && (
        <motion.p
          className="mt-3 text-gold/70 text-sm text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Current bid: <span className="font-bold text-gold-light">₹{currentBid.toLocaleString()}</span>{" "}
          (Base: ₹{(Number(currentPlayer.BasePrice ?? 2000).toLocaleString("en-IN"))})
        </motion.p>
      )}
    </div>
  );
}