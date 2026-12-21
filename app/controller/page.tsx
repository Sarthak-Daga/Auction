"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { send } from "@/lib/sync";
import {
  CurrentPlayerCard,
  SearchPlayer,
  BidControls,
  TeamSelection,
  AuctionManagement,
} from "@/components/controller";
import {
  AuctionPlayer,
  AuctionTeam,
  AuctionState,
  BattingStatistics,
  BowlingStatistics,
} from "@/lib/types";

const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const attachHistoricalStats = (
  players: AuctionPlayer[],
  battingStats: BattingStatistics[],
  bowlingStats: BowlingStatistics[],
): AuctionPlayer[] => {
  return players.map((player) => {
    const key = normalizeName(player.Name);

    const batting = battingStats.find(
      (stat) => normalizeName(stat.playerName) === key,
    );

    const bowling = bowlingStats.find(
      (stat) => normalizeName(stat.playerName) === key,
    );

    return {
      ...player,
      historicalStats:
        batting || bowling
          ? {
              ...(batting && { batting }),
              ...(bowling && { bowling }),
            }
          : undefined,
    };
  });
};

const RESET_SECRET = "RESET2026";

export default function Controller() {
  /* -------------------- STATE -------------------- */
  const [players, setPlayers] = useState<AuctionPlayer[]>([]);
  const [teams, setTeams] = useState<AuctionTeam[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<AuctionPlayer | null>(
    null,
  );
  const [currentBid, setCurrentBid] = useState(0);
  const [increment, setIncrement] = useState(1000);
  const [bidFinalized, setBidFinalized] = useState(false);
  const [searchNo, setSearchNo] = useState("");
  const [baseOverride, setBaseOverride] = useState<number | "">("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [showIntro, setShowIntro] = useState(false);
  const [displayMode, setDisplayMode] = useState<"auction" | "team-squads">(
    "auction",
  );
  /* -------------------- LOAD INITIAL DATA -------------------- */
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/api/import");
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to load auction data");
        }

        const saved = localStorage.getItem("auction_state");
        console.log("Saved auction:", saved);
        console.log("Excel players:", data.players?.length);
        console.log("Excel teams:", data.teams?.length);

        // Restore existing auction, but refresh its historical statistics.
        if (saved) {
          const s = JSON.parse(saved);
          if (Array.isArray(s.teams) && s.teams.length > 0) {
            const restoredPlayers = attachHistoricalStats(
              s.players || [],
              data.battingStats || [],
              data.bowlingStats || [],
            );

            const restoredTeams = (s.teams || []).map((team: AuctionTeam) => ({
              ...team,
              MaxPlayers: Number(team.MaxPlayers ?? 8),
              players: attachHistoricalStats(
                team.players || [],
                data.battingStats || [],
                data.bowlingStats || [],
              ),
            }));

            const restoredCurrentPlayer = s.currentPlayer
              ? attachHistoricalStats(
                  [s.currentPlayer],
                  data.battingStats || [],
                  data.bowlingStats || [],
                )[0]
              : null;

            setPlayers(restoredPlayers);
            setTeams(restoredTeams);
            setCurrentIndex(s.currentIndex ?? 0);
            setCurrentPlayer(restoredCurrentPlayer);
            setCurrentBid(s.currentBid ?? 0);
            setShowIntro(s.showIntro ?? false);
            setDisplayMode(s.displayMode ?? "auction");

            return;
          }
        }
        console.log("RESTORING SAVED AUCTION");

        // Load a fresh auction from the Excel master files.
        const loadedPlayers: AuctionPlayer[] = data.players.map(
          (p: any, idx: number) => ({
            SNo: p.SNo ?? idx + 1,
            Name: p.Name,
            Role: p.Role,
            BasePrice: Number(
              p.BasePrice ?? p.basePrice ?? p["Base Price"] ?? 2000,
            ),
            PhotoFile: p.PhotoFile || "default.png",
            PhoneNumber: p.PhoneNumber,
            soldPrice: undefined,
            unsoldCount: 0,
            status: "available" as const,
          }),
        );

        const playersWithStats = attachHistoricalStats(
          loadedPlayers,
          data.battingStats || [],
          data.bowlingStats || [],
        );

        setPlayers(playersWithStats);

        setTeams(
          data.teams.map((t: any) => ({
            TeamName: t.TeamName,
            Balance: Number(t.Balance),
            players: [],
            playersTaken: 0,
            MaxPlayers: Number(t.MaxPlayers ?? t["Max Players"] ?? 8),
            logo: t.logo,
          })),
        );

        setCurrentIndex(0);
        setCurrentPlayer(null);
        setCurrentBid(0);
        setDisplayMode("auction");
      } catch (error) {
        console.error("Failed to initialize auction:", error);
        alert(
          "Failed to load auction data. Check the Excel files and try again.",
        );
      }
    };

    loadData();
  }, []);

  /* -------------------- BROADCAST (SINGLE SOURCE OF TRUTH) -------------------- */

  const broadcastState = () => {
    const state: AuctionState = {
      players,
      teams,
      currentIndex,
      currentPlayer,
      currentBid,
      showIntro,
      displayMode,
    };

    // Existing laptop display synchronization
    localStorage.setItem("auction_state", JSON.stringify(state));
    send(state);

    // New synchronization with the central server
    fetch("/api/auction-state", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(state),
    }).catch((error) => {
      console.error("Failed to sync auction state with server:", error);
    });
  };

  /* -------------------- AUTO SYNC -------------------- */
  useEffect(() => {
    broadcastState();
  }, [
    players,
    teams,
    currentIndex,
    currentPlayer,
    currentBid,
    showIntro,
    displayMode,
  ]);

  /* -------------------- ACTIONS -------------------- */

  const searchPlayer = () => {
    const idx = players.findIndex((p) => String(p.SNo) === searchNo);
    if (idx === -1) return;

    setCurrentIndex(idx);
    setCurrentPlayer(players[idx]);
    setCurrentBid(players[idx].BasePrice);
    setBidFinalized(false);
    setShowIntro(true);
    setBaseOverride("");
    setDisplayMode("auction");
  };

  const handleBaseOverrideChange = (value: number | "") => {
    setBaseOverride(value);
  };

  const applyBaseOverride = () => {
    if (baseOverride === "" || !currentPlayer) return;
    setCurrentBid(baseOverride);
    setBidFinalized(false);
    setShowIntro(true);
  };

  const increaseBid = () => {
    if (bidFinalized) return;
    setCurrentBid((b) => b + increment);
  };

  const finalizeBid = () => {
    if (!currentPlayer) return;
    setBidFinalized(true);
  };

  const markUnsold = () => {
    if (!currentPlayer) return;

    const updatedPlayers = [...players];
    updatedPlayers[currentIndex] = {
      ...updatedPlayers[currentIndex],
      unsoldCount: (updatedPlayers[currentIndex].unsoldCount || 0) + 1,
    };

    const nextIndex = 0;

    setPlayers(updatedPlayers);
    setCurrentIndex(nextIndex);
    setCurrentPlayer(updatedPlayers[nextIndex] || null);
    setCurrentBid(updatedPlayers[nextIndex]?.BasePrice || 0);
    setBidFinalized(false);
    setBaseOverride("");
    setShowIntro(true);
  };

  const revealAuction = () => {
    setShowIntro(false);
  };

  const awardPlayer = (teamIndex: number) => {
    if (!bidFinalized || !currentPlayer) return alert("Finalize bid first");
    if (teams[teamIndex].Balance < currentBid)
      return alert("Insufficient balance");
    if (teams[teamIndex].playersTaken >= teams[teamIndex].MaxPlayers)
      return alert(
        `Team squad is full (max ${teams[teamIndex].MaxPlayers} players)`,
      );

    const updatedTeams = [...teams];
    const updatedPlayers = [...players];

    updatedTeams[teamIndex].Balance -= currentBid;
    const soldPlayer = {
      ...currentPlayer,
      soldPrice: currentBid,
      status: "sold" as const,
      awardedTeam: updatedTeams[teamIndex].TeamName,
    };

    updatedTeams[teamIndex].players.push(soldPlayer);
    updatedTeams[teamIndex].playersTaken++;

    updatedPlayers.splice(currentIndex, 1);

    setTeams(updatedTeams);
    setPlayers(updatedPlayers);
    setCurrentIndex(0);
    setCurrentPlayer(soldPlayer);
    setBidFinalized(false);
    setShowIntro(false);
    setBaseOverride("");
    setDisplayMode("auction");
  };

  const exportResults = () => {
    const rows: any[] = [];

    teams.forEach((team) =>
      team.players.forEach((p) =>
        rows.push({
          Team: team.TeamName,
          Player: p.Name,
          Role: p.Role,
          Price: p.soldPrice,
        }),
      ),
    );

    const soldSheet = XLSX.utils.json_to_sheet(rows);
    const unsoldSheet = XLSX.utils.json_to_sheet(
      players.map((p) => ({
        SNo: p.SNo,
        Name: p.Name,
        Role: p.Role,
        BasePrice: p.BasePrice,
      })),
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, soldSheet, "Sold Players");
    XLSX.utils.book_append_sheet(wb, unsoldSheet, "Unsold Players");

    XLSX.writeFile(wb, "auction_results.xlsx");
  };

  const handleImportRegistration = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "registration");

    const res = await fetch("/api/import", { method: "POST", body: formData });
    const data = await res.json();

    if (data.success) {
      const newPlayers: AuctionPlayer[] = data.players.map(
        (p: any, idx: number) => ({
          SNo: p.SNo ?? idx + 1,
          Name: p.Name,
          Role: p.Role,
          BasePrice: Number(
            p.BasePrice ?? p.basePrice ?? p["Base Price"] ?? 2000,
          ),
          PhotoFile: p.PhotoFile || "default.png",
          PhoneNumber: p.PhoneNumber,
          soldPrice: undefined,
          unsoldCount: 0,
          status: "available" as const,
        }),
      );

      const statsResponse = await fetch("/api/import");
      const statsData = await statsResponse.json();

      if (!statsData.success) {
        throw new Error(
          statsData.error || "Failed to load historical statistics",
        );
      }

      const playersWithStats = attachHistoricalStats(
        newPlayers,
        statsData.battingStats || [],
        statsData.bowlingStats || [],
      );

      setPlayers(playersWithStats);
      setCurrentIndex(0);
      setCurrentPlayer(null);
      setCurrentBid(0);
      setBidFinalized(false);
      setDisplayMode("auction");
      alert(`Successfully imported ${newPlayers.length} players!`);
    } else {
      throw new Error(data.error || "Import failed");
    }
  };

  const confirmResetAuction = () => {
    if (resetCode.trim().toUpperCase() !== RESET_SECRET) {
      alert("Invalid reset code ❌");
      return;
    }

    localStorage.removeItem("auction_state");
    send({ reset: true });

    setPlayers([]);
    setTeams([]);
    setCurrentPlayer(null);
    setCurrentIndex(0);
    setCurrentBid(0);
    setBidFinalized(false);
    setShowResetModal(false);
    setResetCode("");
    console.log("RESET USED");

    window.location.reload();
  };

  return (
    <>
      <div className="auction-screen min-h-screen p-6 lg:p-8">
        <header className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <img
                src="/logos/m2ain.png"
                alt="MPL Logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <h1 className="heading-display heading-xl text-white">
                  Auction Controller
                </h1>
                <p className="text-secondary text-sm">
                  MPL Season 4 — Player Auction
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-red-600/20 border border-red-500/40 rounded-full">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 font-mono text-xs font-bold uppercase tracking-wider">
                Controller Mode
              </span>
            </div>
          </div>
        </header>
        {/* Audience Display Controls */}
        <section className="flex flex-wrap gap-3">
          <button
            onClick={() => setDisplayMode("team-squads")}
            className="btn btn-primary"
          >
            SHOW TEAM SQUADS
          </button>

          <button
            onClick={() => setDisplayMode("auction")}
            className="btn btn-ghost"
          >
            HIDE TEAM SQUADS
          </button>
        </section>

        <div className="max-w-480 mx-auto space-y-6">
          {/* Primary controls: wide and easy to operate during a live auction */}
          <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] gap-6 items-start">
            <div className="space-y-6 min-w-0">
              <SearchPlayer
                players={players}
                searchNo={searchNo}
                onSearchChange={setSearchNo}
                onSearch={searchPlayer}
                currentPlayer={currentPlayer}
              />
              <CurrentPlayerCard
                player={currentPlayer}
                currentBid={currentBid}
                baseOverride={baseOverride}
                onBaseOverrideChange={handleBaseOverrideChange}
                onApplyBaseOverride={applyBaseOverride}
                bidFinalized={bidFinalized}
              />
            </div>
            <div className="min-w-0 space-y-6">
              <BidControls
                increment={increment}
                onIncrementChange={setIncrement}
                currentBid={currentBid}
                onIncreaseBid={increaseBid}
                onFinalizeBid={finalizeBid}
                onMarkUnsold={markUnsold}
                bidFinalized={bidFinalized}
                currentPlayer={currentPlayer}
              />

              {/* Team Bidding Capacity */}
            </div>
          </section>

          {/* Team cards get the full available width instead of a narrow sidebar */}
          <section className="card panel">
            <TeamSelection
              teams={teams}
              onAwardPlayer={awardPlayer}
              bidFinalized={bidFinalized}
              currentPlayer={currentPlayer}
              currentBid={currentBid}
            />
          </section>

          <AuctionManagement
            players={players}
            teams={teams}
            onExport={exportResults}
            onReset={() => setShowResetModal(true)}
            onImportRegistration={handleImportRegistration}
          />
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowResetModal(false);
            setResetCode("");
          }}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Confirm Reset</h2>

            <p className="modal-text">
              Type <span className="text-red-400 font-bold">RESET2026</span> to
              permanently reset the auction. This will clear all bids, team
              rosters, and player assignments.
            </p>

            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              className="modal-input"
              placeholder="Enter reset code"
              autoFocus
              spellCheck={false}
            />

            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowResetModal(false);
                  setResetCode("");
                }}
                className="btn btn-ghost"
              >
                Cancel
              </button>

              <button onClick={confirmResetAuction} className="btn btn-danger">
                RESET AUCTION
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
