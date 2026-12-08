"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BattingStatistics, BowlingStatistics } from "@/lib/types";
import { BattingStatsPanel } from "./BattingStatsPanel";
import { BowlingStatsPanel } from "./BowlingStatsPanel";
import { StatsLoader } from "./StatsLoader";

interface TeamWithLogo {
  TeamName: string;
  Balance: number;
  logo: string;
}

interface StatsApiResponse {
  success: boolean;
  battingStats: any[] | null;
  bowlingStats: any[] | null;
  teams: TeamWithLogo[];
  error?: string;
}

export function useStats() {
  const [stats, setStats] = useState<{
    batting: BattingStatistics | null;
    bowling: BowlingStatistics | null;
  }>({ batting: null, bowling: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        const data: StatsApiResponse = await res.json();

        if (!mounted) return;

        setStats({
          batting: data.battingStats ? normalizeBattingStats(data.battingStats) : null,
          bowling: data.bowlingStats ? normalizeBowlingStats(data.bowlingStats) : null,
        });
        setError(data.error || null);
      } catch (err) {
        if (!mounted) return;
        setError("Failed to load statistics");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();

    return () => {
      mounted = false;
    };
  }, []);

  return { stats, loading, error };
}

// Normalize API stats to our type format
function normalizeBattingStats(apiStats: any[]): BattingStatistics | null {
  if (!apiStats || apiStats.length === 0) return null;

  const stat = apiStats[0];

  return {
    playerId: stat.playerId || stat["Player ID"] || "",
    playerName: stat.playerName || stat["Player Name"] || stat.Name || "",
    teamName: stat.teamName || stat["Team Name"] || "",
    battingHand: stat.battingHand || stat["Batting Hand"] || "Right",
    mat: Number(stat.mat || stat.Mat || 0),
    inns: Number(stat.inns || stat.Inns || 0),
    runs: Number(stat.runs || stat.Runs || 0),
    balls: Number(stat.balls || stat.Balls || 0),
    highest: stat.highest || stat.Highest || "",
    notOut: Number(stat.notOut || stat["Not Out"] || stat["N/O"] || 0),
    avg: Number(stat.avg || stat.Avg || 0),
    sr: Number(stat.sr || stat.SR || 0),
    fours: Number(stat.fours || stat["4s"] || 0),
    sixes: Number(stat.sixes || stat["6s"] || 0),
    fifties: Number(stat.fifties || stat["50s"] || 0),
    hundreds: Number(stat.hundreds || stat["100s"] || 0),
  };
}

function normalizeBowlingStats(apiStats: any[]): BowlingStatistics | null {
  if (!apiStats || apiStats.length === 0) return null;

  const stat = apiStats[0];

  return {
    playerId: stat.playerId || stat["Player ID"] || "",
    playerName: stat.playerName || stat["Player Name"] || stat.Name || "",
    teamName: stat.teamName || stat["Team Name"] || "",
    bowlingStyle: stat.bowlingStyle || stat["Bowling Style"] || "",
    mat: Number(stat.mat || stat.Mat || 0),
    inns: Number(stat.inns || stat.Inns || 0),
    overs: Number(stat.overs || stat.Overs || 0),
    runs: Number(stat.runs || stat.Runs || 0),
    wickets: Number(stat.wickets || stat.Wickets || 0),
    highest: stat.highest || stat.Highest || "",
    maidens: Number(stat.maidens || stat.Maidens || 0),
    avg: Number(stat.avg || stat.Avg || 0),
    econ: Number(stat.econ || stat.Econ || 0),
    sr: Number(stat.sr || stat.SR || 0),
  };
}

export function LoadableBattingStats({
  playerName,
  className
}: {
  playerName: string | undefined;
  className?: string;
}) {
  const { stats, loading, error } = useStats();

  if (loading) {
    return <StatsLoader className={className} />;
  }

  if (!playerName) {
    return (
      <div className={`stats-panel ${className}`}>
        <div className="panel text-center py-12">
          <p className="text-secondary text-lg">No player selected</p>
        </div>
      </div>
    );
  }

  const battingStats = getPlayerBattingStats(stats.batting || [], playerName);
  const bowlingStats = getPlayerBowlingStats(stats.bowling || [], playerName);

  return (
    <>
      <div className="flex flex-col min-h-0">
        <div className="flex items-center gap-2 px-1 mb-2">
          <span className="text-gold text-lg">🏏</span>
          <h3 className="heading-sm text-gold">Batting Career</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          <BattingStatsPanel stats={battingStats} />
        </div>
      </div>

      <div className="flex flex-col min-h-0">
        <div className="flex items-center gap-2 px-1 mb-2">
          <span className="text-gold text-lg">🎯</span>
          <h3 className="heading-sm text-gold">Bowling Career</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          <BowlingStatsPanel stats={bowlingStats} />
        </div>
      </div>
    </>
  );
}