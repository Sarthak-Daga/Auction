"use client";

import { BattingStatistics } from "@/lib/types";

interface BattingStatsPanelProps {
  stats: BattingStatistics | null;
  className?: string;
}

// Column definitions matching the exact fields specified
const BATTING_COLUMNS = [
  { key: "playerName", header: "Player Name", width: "25%" },
  { key: "teamName", header: "Team Name", width: "18%" },
  { key: "battingHand", header: "Batting Hand", width: "10%" },
  { key: "mat", header: "Mat", width: "6%" },
  { key: "inns", header: "Inns", width: "6%" },
  { key: "runs", header: "Runs", width: "8%" },
  { key: "balls", header: "Balls", width: "8%" },
  { key: "highest", header: "Highest", width: "10%" },
  { key: "notOut", header: "N/O", width: "6%" },
  { key: "avg", header: "Avg", width: "8%" },
  { key: "sr", header: "SR", width: "8%" },
  { key: "fours", header: "4s", width: "6%" },
  { key: "sixes", header: "6s", width: "6%" },
  { key: "fifties", header: "50s", width: "6%" },
  { key: "hundreds", header: "100s", width: "6%" },
] as const;

export function BattingStatsPanel({ stats, className = "" }: BattingStatsPanelProps) {
  if (!stats) {
    return (
      <div className={`stats-panel ${className}`}>
        <div className="panel text-center py-12">
          <div className="text-gold/50 text-4xl mb-3">🏏</div>
          <p className="text-secondary text-lg">No previous season batting statistics available</p>
          <p className="text-muted text-sm mt-1">Statistics will appear here once imported</p>
        </div>
      </div>
    );
  }

  const rowData = [
    { key: "playerName", value: stats.playerName, isName: true },
    { key: "teamName", value: stats.teamName },
    { key: "battingHand", value: stats.battingHand },
    { key: "mat", value: stats.mat.toString() },
    { key: "inns", value: stats.inns.toString() },
    { key: "runs", value: stats.runs.toLocaleString(), highlight: true },
    { key: "balls", value: stats.balls.toLocaleString() },
    { key: "highest", value: stats.highest, highlight: true },
    { key: "notOut", value: stats.notOut.toString() },
    { key: "avg", value: stats.avg.toFixed(2), highlight: true },
    { key: "sr", value: stats.sr.toFixed(2) },
    { key: "fours", value: stats.fours.toString() },
    { key: "sixes", value: stats.sixes.toString(), highlight: true },
    { key: "fifties", value: stats.fifties.toString() },
    { key: "hundreds", value: stats.hundreds.toString(), highlight: true },
  ];

  const columnWidths = BATTING_COLUMNS.map(c => c.width).join(" ");

  return (
    <div className={`stats-panel ${className}`}>
      {/* Header */}
      <div className="stats-header" style={{ gridTemplateColumns: columnWidths }}>
        {BATTING_COLUMNS.map((col) => (
          <div key={col.key} className="stats-cell">{col.header}</div>
        ))}
      </div>

      {/* Single row of data */}
      <div className="stats-row" style={{ gridTemplateColumns: columnWidths }}>
        {rowData.map((cell, idx) => (
          <div
            key={cell.key}
            className={`stats-cell ${cell.isName ? "stats-cell-name" : "stats-cell-value"} ${cell.highlight ? "stats-cell-highlight" : ""}`}
          >
            {cell.value}
          </div>
        ))}
      </div>
    </div>
  );
}