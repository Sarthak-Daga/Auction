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

export default function OrganiserPage() {
  const [auctionState, setAuctionState] = useState<AuctionState | null>(null);

  useEffect(() => {
    const fetchAuctionState = async () => {
      try {
        const response = await fetch("/api/auction-state");

        if (!response.ok) {
          throw new Error("Failed to fetch auction state");
        }

        const data = await response.json();
        setAuctionState(data.state);
      } catch (error) {
        console.error("Error fetching auction state:", error);
      }
    };

    fetchAuctionState();

    const interval = setInterval(fetchAuctionState, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!auctionState) {
    return (
      <main className="min-h-screen bg-[#050a14] text-white flex items-center justify-center">
        Loading organiser dashboard...
      </main>
    );
  }

  const teams = auctionState.teams;

  return (
    <main className="min-h-screen bg-[#050a14] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wider">
              MPL4 <span className="text-[#d4a843]">ORGANISER</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Live Team Budget Overview
            </p>
          </div>

          <div className="flex items-center gap-2 text-green-400 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            LIVE
          </div>
        </header>

        {/* Summary */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Team Overview</h2>
          <span className="text-xs text-slate-400">{teams.length} TEAMS</span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#26364f]">
          <table className="w-full min-w-[750px] text-left border-collapse">
            <thead className="bg-[#111e32]">
              <tr className="text-xs tracking-wider text-slate-400">
                <th className="p-4">TEAM</th>
                <th className="p-4 text-center">MAX BID ALLOWED</th>
                <th className="p-4 text-center">CURRENT BALANCE</th>
                <th className="p-4 text-center">SQUAD SIZE</th>
                <th className="p-4 text-center">PLAYERS REMAINING</th>
              </tr>
            </thead>

            <tbody>
              {teams.map((team, index) => {
                const playersTaken = team.playersTaken ?? 0;

                const playersLeft = Math.max(0, team.MaxPlayers - playersTaken);

                const minBalanceRequired = MIN_BASE_PRICE * playersLeft;

                const maxBidAllowed =
                  playersLeft === 0
                    ? 0
                    : Math.max(
                        0,
                        team.Balance - MIN_BASE_PRICE * (playersLeft - 1),
                      );

                return (
                  <tr
                    key={team.TeamName}
                    className={`border-t border-[#26364f] ${
                      index % 2 === 0 ? "bg-[#0b1424]" : "bg-[#101a2b]"
                    } hover:bg-[#17253a] transition-colors`}
                  >
                    {/* Team name */}
                    <td className="p-4 font-bold whitespace-nowrap">
                      {team.TeamName}
                    </td>

                    {/* Max bid */}
                    <td className="p-4 text-center">
                      <span className="inline-block px-3 py-2 rounded-lg bg-[#d4a843]/10 border border-[#d4a843]/40 text-[#d4a843] font-bold whitespace-nowrap">
                        {formatMoney(maxBidAllowed)}
                      </span>
                    </td>

                    {/* Balance */}
                    <td className="p-4 text-center font-semibold whitespace-nowrap">
                      {formatMoney(team.Balance)}
                    </td>

                    {/* Squad size */}
                    <td className="p-4 text-center">
                      <span className="font-bold">{playersTaken}</span>
                      <span className="text-slate-500">
                        {" / "}
                        {team.MaxPlayers}
                      </span>
                    </td>

                    {/* Players remaining */}
                    <td className="p-4 text-center">
                      <span className="text-cyan-400 font-bold">
                        {playersLeft}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-500 mt-4">
          Maximum bid is calculated after reserving ₹2,000 for every remaining
          squad slot.
        </p>
      </div>
    </main>
  );
}
