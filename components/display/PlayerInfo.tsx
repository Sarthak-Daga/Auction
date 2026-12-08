"use client";

import { AuctionPlayer } from "@/lib/types";

interface PlayerInfoProps {
  player: AuctionPlayer;
  className?: string;
}

export function PlayerInfo({ player, className = "" }: PlayerInfoProps) {
  const roleColors: Record<string, string> = {
    "All Rounder": "bg-amber-500/20 text-amber-300 border-amber-500/40",
    "Batting": "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    "Bowling": "bg-blue-500/20 text-blue-300 border-blue-500/40",
    "Wicketkeeper": "bg-violet-500/20 text-violet-300 border-violet-500/40",
  };

  const roleColorClass = roleColors[player.Role] || "bg-slate-500/20 text-slate-300 border-slate-500/40";

  return (
    <div className={`text-center ${className}`}>
      {/* Serial Number Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-gold text-sm font-mono font-bold mb-4">
        <span className="text-xs text-gold/60 uppercase tracking-wider">S.No</span>
        <span className="text-xl">{player.SNo}</span>
      </div>

      {/* Player Name */}
      <h1 className="heading-display heading-xl text-white mb-2">
        {player.Name}
      </h1>

      {/* Role Badge */}
      <span className={`badge ${roleColorClass} mb-4`}>
        {player.Role}
      </span>

      {/* Base Price */}
      <div className="flex items-center justify-center gap-2 text-gold-light font-mono text-lg">
        <span className="text-secondary text-sm uppercase tracking-wider">Base Price</span>
        <span className="text-2xl font-bold">
  ₹{Number(player.BasePrice ?? 2000).toLocaleString("en-IN")}
</span>
      </div>

      {/* Status */}
      {player.status && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {player.status === "sold" && (
            <span className="badge badge-sold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Sold to {player.awardedTeam} for ₹{player.soldPrice?.toLocaleString()}
            </span>
          )}
          {player.status === "unsold" && (
            <span className="badge badge-unsold">Unsold</span>
          )}
          {player.status === "available" && (
            <span className="badge badge-available">Available</span>
          )}
        </div>
      )}
    </div>
  );
}