"use client";

import { AuctionTeam } from "@/lib/types";

interface TeamRosterProps {
  teams: AuctionTeam[];
  maxPlayersPerTeam?: number;
  className?: string;
}

const MAX_PLAYERS = 8;

export function TeamRoster({ teams, maxPlayersPerTeam = MAX_PLAYERS, className = "" }: TeamRosterProps) {
  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {teams.map((team) => (
        <TeamCard key={team.TeamName} team={team} maxPlayers={maxPlayersPerTeam} />
      ))}
    </div>
  );
}

function TeamCard({ team, maxPlayers }: { team: AuctionTeam; maxPlayers: number }) {
  const isFull = team.playersTaken >= maxPlayers;
  const playersSorted = [...team.players].sort((a, b) => (b.soldPrice || 0) - (a.soldPrice || 0));

  return (
    <div className={`team-card ${isFull ? "full" : ""}`}>
      {/* Team Header */}
      <div className="team-header">
        <div className="flex items-center gap-2">
          {team.logo && (
            <img
              src={`/logos/${team.logo}`}
              alt={team.TeamName}
              className="w-8 h-8 object-contain"
            />
          )}
          <span className="team-name truncate">{team.TeamName}</span>
        </div>
        <div className="team-balance text-mono">₹{team.Balance.toLocaleString()}</div>
      </div>

      {/* Players List */}
      <div className="team-players-list">
        {playersSorted.map((player, idx) => (
          <div key={`${player.SNo}-${idx}`} className="team-player-item">
            <span className="team-player-name">{player.Name}</span>
            <span className="team-player-price text-mono">
              ₹{(player.soldPrice || 0).toLocaleString()}
            </span>
          </div>
        ))}

        {/* Empty Slots */}
        {Array.from({ length: maxPlayers - team.playersTaken }).map((_, i) => (
          <div key={`empty-${i}`} className="team-player-item">
            <span className="team-empty-slot">—</span>
            <span className="team-empty-slot text-mono">—</span>
          </div>
        ))}

        {/* Players count indicator */}
        <div className="mt-2 pt-2 border-t border-white/10 flex justify-between text-xs text-muted">
          <span>Squad: {team.playersTaken} / {maxPlayers}</span>
          <span className={isFull ? "text-gold" : "text-secondary"}>
            {isFull ? "SQUAD FULL" : `${maxPlayers - team.playersTaken} slots left`}
          </span>
        </div>
      </div>
    </div>
  );
}