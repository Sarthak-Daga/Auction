"use client";

import { motion } from "framer-motion";
import { AuctionTeam } from "@/lib/types";
import { MIN_BASE_PRICE } from "@/lib/constants";

interface TeamSelectionProps {
  teams: AuctionTeam[];
  onAwardPlayer: (teamIndex: number) => void;
  bidFinalized: boolean;
  currentPlayer: any | null;
  currentBid?: number;
  maxPlayersPerTeam?: number;
  className?: string;
}

export function TeamSelection({
  teams,
  onAwardPlayer,
  bidFinalized,
  currentPlayer,
  currentBid,
  className = "",
}: TeamSelectionProps) {
  const canAward = bidFinalized && currentPlayer;

  return (
    <div className={`${className}`}>
      <h3 className="heading-sm text-gold mb-4">Team Selection</h3>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {teams.map((team, index) => {
          const playersPurchased = team.playersTaken ?? 0;
          const playersLeft = Math.max(0, team.MaxPlayers - playersPurchased);

          const minBalanceRequired = MIN_BASE_PRICE * playersLeft;

          const maxBidAllowed =
            playersLeft === 0
              ? 0
              : Math.max(0, team.Balance - MIN_BASE_PRICE * (playersLeft - 1));

          const isFull = playersLeft === 0;

          const canSelect =
            canAward &&
            !isFull &&
            (currentBid ?? currentPlayer?.BasePrice ?? 0) <= maxBidAllowed;
          return (
            <button
              key={team.TeamName}
              onClick={() => onAwardPlayer(index)}
              disabled={!canSelect}
              className={`team-card relative p-4 text-left transition-all duration-200 ${
                canSelect
                  ? "hover:border-electric-blue hover:shadow-glow-blue cursor-pointer"
                  : "opacity-50 cursor-not-allowed"
              } ${isFull ? "border-gold/50" : ""}`}
            >
              {/* Team Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  {team.logo && (
                    <img
                      src={`/logos/${team.logo}`}
                      alt={team.TeamName}
                      className="w-7 h-7 object-contain shrink-0"
                    />
                  )}
                  <span className="font-semibold text-white truncate">
                    {team.TeamName}
                  </span>
                </div>
                {isFull && (
                  <span className="badge badge-gold text-xs shrink-0">
                    FULL
                  </span>
                )}
              </div>

              {/* Balance */}
              {/* Team Financial Overview */}
              <div className="mb-3 p-3 bg-black/20 rounded-lg space-y-3">
                {/* Balance and Maximum Bid */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-secondary text-xs">Current Balance</p>
                    <p className="text-gold-light font-mono font-bold text-lg">
                      ₹{team.Balance.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-secondary text-xs">Maximum Bid</p>
                    <p
                      className={`font-mono font-bold text-lg ${
                        maxBidAllowed < 0 ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      ₹{maxBidAllowed.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10" />

                {/* Squad Information */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-secondary text-xs">Purchased</p>
                    <p className="text-white font-semibold">
                      {playersPurchased}/{team.MaxPlayers}
                    </p>
                  </div>

                  <div>
                    <p className="text-secondary text-xs">Slots Left</p>
                    <p className="text-white font-semibold">{playersLeft}</p>
                  </div>

                  <div>
                    <p className="text-secondary text-xs">Min. Reserve</p>
                    <p className="text-white font-semibold text-sm">
                      ₹{minBalanceRequired.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Players List Preview */}
              <div className="max-h-32 overflow-y-auto space-y-1 mb-3">
                {team.players.length > 0 ? (
                  team.players
                    .slice()
                    .sort((a, b) => (b.soldPrice || 0) - (a.soldPrice || 0))
                    .map((player, i) => (
                      <div
                        key={`${player.SNo}-${i}`}
                        className="flex justify-between text-xs px-2 py-1 bg-black/20 rounded"
                      >
                        <span className="truncate text-white/90 pr-2">
                          {player.Name}
                        </span>
                        <span className="text-gold-light font-mono whitespace-nowrap">
                          ₹{(player.soldPrice || 0).toLocaleString()}
                        </span>
                      </div>
                    ))
                ) : (
                  <p className="text-muted text-xs text-center py-2">
                    No players yet
                  </p>
                )}
              </div>

              {/* Award Button */}
              <div className="pt-2 border-t border-white/10">
                <span
                  className={`w-full py-2 px-3 rounded-lg text-center text-sm font-bold transition-colors ${
                    canSelect
                      ? "bg-electric-blue text-bg-deep hover:bg-electric-blue-dim"
                      : isFull
                        ? "bg-amber-500/20 text-amber-300"
                        : !bidFinalized
                          ? "bg-slate-600 text-slate-400"
                          : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {isFull
                    ? "SQUAD FULL"
                    : !bidFinalized
                      ? "Finalize Bid First"
                      : team.Balance <
                          (currentBid ?? currentPlayer?.BasePrice ?? 0)
                        ? "Insufficient Balance"
                        : "Award Player"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {bidFinalized && currentPlayer && (
        <motion.p
          className="mt-4 p-3 bg-gold/10 border border-gold/30 rounded-xl text-center text-gold-light text-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Click a team card to award{" "}
          <span className="font-bold">{currentPlayer.Name}</span> for ₹{" "}
          <span className="font-mono">
            {currentPlayer.BasePrice.toLocaleString()}
          </span>
        </motion.p>
      )}
    </div>
  );
}
