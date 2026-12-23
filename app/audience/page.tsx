"use client";

import { useEffect, useState } from "react";
import type { AuctionState } from "@/lib/types";
import { MIN_BASE_PRICE } from "@/lib/constants";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AudiencePage() {
  const [auctionState, setAuctionState] = useState<AuctionState | null>(null);

  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);

  // Fetch auction data
  useEffect(() => {
    const fetchAuctionResults = async () => {
      try {
        const response = await fetch("/api/auction-state");

        if (!response.ok) {
          throw new Error("Failed to fetch auction results");
        }

        const data = await response.json();
        setAuctionState(data.state);
      } catch (error) {
        console.error("Error fetching auction results:", error);
      }
    };

    fetchAuctionResults();

    const interval = setInterval(fetchAuctionResults, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!auctionState) {
    return (
      <main className="min-h-screen bg-[#050a14] text-white flex items-center justify-center">
        Loading auction results...
      </main>
    );
  }

  const teams = auctionState.teams;
  const selectedTeam = teams[selectedTeamIndex] ?? teams[0];

  if (!selectedTeam) {
    return (
      <main className="min-h-screen bg-[#050a14] text-white flex items-center justify-center">
        No teams available.
      </main>
    );
  }

  const squadLeft = selectedTeam.MaxPlayers - selectedTeam.playersTaken;

  const playersPurchased = selectedTeam.playersTaken ?? 0;

  const playersLeft = Math.max(0, selectedTeam.MaxPlayers - playersPurchased);

  // const minBalanceRequired = MIN_BASE_PRICE * playersLeft;

  // const maxBidAllowed = selectedTeam.Balance - minBalanceRequired;

  const minBalanceRequired = MIN_BASE_PRICE * playersLeft;

const maxBidAllowed =
  playersLeft === 0
    ? 0
    : Math.max(
        0,
        selectedTeam.Balance - MIN_BASE_PRICE * (playersLeft - 1)
      );

  return (
    <main className="min-h-screen bg-[#050a14] text-white p-4 md:p-6">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-wider">
            MPL4 <span className="text-[#d4a843]">AUCTION</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Team Squad Overview
          </p>
        </div>

        <div className="flex items-center gap-2 text-green-400 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          LIVE
        </div>
      </header>

      {/* Dashboard */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
        {/* Left: Team Selection */}
        <aside className="min-w-0">
          <label
            htmlFor="team-select"
            className="block text-xs font-semibold tracking-widest text-[#d4a843] mb-2"
          >
            SELECT TEAM
          </label>

          <select
            id="team-select"
            value={selectedTeamIndex}
            onChange={(e) => setSelectedTeamIndex(Number(e.target.value))}
            className="w-full p-4 rounded-lg border border-[#26364f] bg-[#101a2b] text-white font-semibold outline-none focus:border-[#d4a843] focus:ring-1 focus:ring-[#d4a843] cursor-pointer"
          >
            {teams.map((team, index) => (
              <option
                key={team.TeamName}
                value={index}
                className="bg-[#101a2b] text-white"
              >
                {team.TeamName}
              </option>
            ))}
          </select>
        </aside>

        {/* Right: Selected Team */}
        <section className="min-w-0 bg-[#0b1424] border border-[#26364f] rounded-xl p-4 md:p-6">
          {/* Team Heading */}
          <div className="mb-5">
            <p className="text-xs text-[#d4a843] tracking-widest font-semibold">
              SELECTED TEAM
            </p>
            <h2 className="text-2xl font-bold mt-1">{selectedTeam.TeamName}</h2>
          </div>

          {/* Team Statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <div className="bg-[#111e32] rounded-lg p-3">
              <p className="text-xs text-slate-400">BALANCE</p>
              <p className="text-lg font-bold text-[#d4a843] mt-2">
                {formatMoney(selectedTeam.Balance)}
              </p>
            </div>

            <div className="bg-[#111e32] rounded-lg p-3">
              <p className="text-xs text-slate-400">SQUAD SIZE</p>
              <p className="text-lg font-bold mt-2">
                {selectedTeam.playersTaken}
              </p>
            </div>

            <div className="bg-[#111e32] rounded-lg p-3">
              <p className="text-xs text-slate-400">SQUAD LEFT</p>
              <p className="text-lg font-bold text-cyan-400 mt-2">
                {squadLeft}
              </p>
            </div>

            <div className="bg-[#111e32] rounded-lg p-3">
              <p className="text-xs text-slate-400">MAX SQUAD</p>
              <p className="text-lg font-bold mt-2">
                {selectedTeam.MaxPlayers}
              </p>
            </div>
          </div>

          {/* Max Bid Allowed */}
          <div className="bg-[#111e32] border border-[#26364f] rounded-lg p-4 mb-6">
            <p className="text-xs text-slate-400">MAX BID ALLOWED</p>

            <p
              className={`text-xl font-bold mt-2 ${
                maxBidAllowed < 0 ? "text-red-400" : "text-cyan-400"
              }`}
            >
              {formatMoney(maxBidAllowed)}
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Minimum reserve: {formatMoney(minBalanceRequired)}
            </p>
          </div>

          {/* Squad Members */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Squad Members</h3>

              <span className="text-xs text-[#d4a843]">
                {selectedTeam.players.length} PLAYERS
              </span>
            </div>

            {selectedTeam.players.length === 0 ? (
              <div className="border border-dashed border-[#26364f] rounded-lg p-8 text-center text-slate-500">
                No players awarded to this team yet.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedTeam.players.map((player, index) => (
                  <div
                    key={`${player.SNo}-${index}`}
                    className="bg-[#111e32] border border-[#26364f] rounded-lg p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{player.Name}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {player.Role}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400">SOLD PRICE</p>
                      <p className="font-bold text-[#d4a843] mt-1">
                        {formatMoney(player.soldPrice ?? 0)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
