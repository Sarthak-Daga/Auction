"use client";

import { AuctionPlayer } from "@/lib/types";
import { PlayerPortrait } from "@/components/display/PlayerPortrait";

interface CurrentPlayerCardProps {
  player: AuctionPlayer | null;
  currentBid: number;
  baseOverride: number | "";
  onBaseOverrideChange: (value: number | "") => void;
  onApplyBaseOverride: () => void;
  bidFinalized: boolean;
  className?: string;
}

export function CurrentPlayerCard({
  player,
  currentBid,
  baseOverride,
  onBaseOverrideChange,
  onApplyBaseOverride,
  bidFinalized,
  className = "",
}: CurrentPlayerCardProps) {
  if (!player) {
    return (
      <div className={`card panel ${className}`}>
        <div className="text-center py-12">
          <div className="text-gold/50 text-6xl mb-4">🏏</div>
          <p className="text-secondary text-lg">No player selected</p>
          <p className="text-muted text-sm mt-1">
            Search for a player or wait for next
          </p>
        </div>
      </div>
    );
  }
  const basePrice =
    player.BasePrice == null || !Number.isFinite(Number(player.BasePrice))
      ? 2000
      : Number(player.BasePrice);
  const safeCurrentBid =
    typeof currentBid === "number" && Number.isFinite(currentBid)
      ? currentBid
      : basePrice;

  const roleColors: Record<string, string> = {
    "All Rounder": "bg-amber-500/20 text-amber-300 border-amber-500/40",
    Batting: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    Bowling: "bg-blue-500/20 text-blue-300 border-blue-500/40",
    Wicketkeeper: "bg-violet-500/20 text-violet-300 border-violet-500/40",
  };

  const roleColorClass =
    roleColors[player.Role] ||
    "bg-slate-500/20 text-slate-300 border-slate-500/40";

  return (
    <div className={`card panel ${className}`}>
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        {/* Portrait */}
        <div className="flex-shrink-0">
          <PlayerPortrait player={player} size="medium" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className={`badge ${roleColorClass}`}>{player.Role}</span>
            <span className="badge badge-gold text-xs">S.No: {player.SNo}</span>
          </div>

          <h2 className="heading-lg text-white mb-2 truncate">{player.Name}</h2>

          <div className="flex flex-wrap items-center gap-4 text-secondary text-sm mb-4">
            <span className="flex items-center gap-1">
              <span className="text-gold/60">Base:</span>
              <span className="text-gold-light font-mono font-bold">
                ₹{basePrice.toLocaleString("en-IN")}
              </span>
            </span>
            {player.PhoneNumber && (
              <span className="flex items-center gap-1">
                <span className="text-muted">📞</span>
                <span>{player.PhoneNumber}</span>
              </span>
            )}
          </div>

          {/* Current Bid */}
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gold/10 to-electric-blue/10 border border-gold/30 rounded-xl">
            <div className="text-secondary text-sm uppercase tracking-wider">
              Current Bid
            </div>
            <div className="text-3xl font-bold text-gold-light font-mono">
              ₹{safeCurrentBid.toLocaleString("en-IN")}
            </div>
            {safeCurrentBid > basePrice && (
              <span className="badge badge-gold text-xs ml-2">
                +₹{(safeCurrentBid - basePrice).toLocaleString("en-IN")} from base
              </span>
            )}
          </div>
        </div>

        {/* Base Price Override */}
        <div className="w-full lg:w-64 mt-4 lg:mt-0">
          <label className="label">Override Base Price</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={baseOverride}
              onChange={(e) =>
                onBaseOverrideChange(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              placeholder="Lower base price"
              className="input flex-1"
              min="0"
              step="100"
            />
            <button
              onClick={onApplyBaseOverride}
              disabled={baseOverride === "" || bidFinalized}
              className="btn btn-primary whitespace-nowrap"
            >
              Apply
            </button>
          </div>
          <p className="text-muted text-xs mt-1">
            Enter a lower base price to restart bidding
          </p>
        </div>
      </div>
    </div>
  );
}
