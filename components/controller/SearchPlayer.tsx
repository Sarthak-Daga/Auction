"use client";

import { motion } from "framer-motion";
import { AuctionPlayer } from "@/lib/types";

interface SearchPlayerProps {
  players: AuctionPlayer[];
  searchNo: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  currentPlayer: AuctionPlayer | null;
  className?: string;
}

export function SearchPlayer({
  players,
  searchNo,
  onSearchChange,
  onSearch,
  currentPlayer,
  className = "",
}: SearchPlayerProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      onSearch();
    }
  };

  // Show feedback if search was attempted but player not found
  const notFound = searchNo && !players.find((p) => String(p.SNo) === searchNo);

  return (
    <div className={`card panel ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="heading-sm text-gold">Search Player</h3>
        {currentPlayer && (
          <span className="badge badge-available text-xs">
            Current: {currentPlayer.SNo} - {currentPlayer.Name}
          </span>
        )}
      </div>

      <div className="flex gap-3">
        <label className="sr-only" htmlFor="player-search">
          Search by serial number
        </label>
        <input
          id="player-search"
          type="number"
          value={searchNo}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter S.No"
          className={`input flex-1 ${notFound ? "input-error" : ""}`}
          min="1"
          max={players.length}
          autoFocus
        />
        <button
          onClick={onSearch}
          disabled={!searchNo}
          className="btn btn-primary whitespace-nowrap"
        >
          Load Player
        </button>
      </div>

      {notFound && (
        <motion.p
          className="mt-3 text-red-400 text-sm flex items-center gap-1"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="w-4 h-4 flex items-center justify-center">⚠</span>
          Player with S.No <span className="font-mono font-bold">{searchNo}</span> not found
        </motion.p>
      )}

      {players.length > 0 && (
        <p className="mt-3 text-muted text-xs">
          Available range: <span className="font-mono text-secondary">1</span> -{" "}
          <span className="font-mono text-secondary">{players.length}</span>
        </p>
      )}
    </div>
  );
}