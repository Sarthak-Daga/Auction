"use client";

import { BowlingStatistics } from "@/lib/types";

interface BowlingStatsPanelProps {
  stats: BowlingStatistics | null;
  className?: string;
}

// Column definitions matching the exact fields specified
const BOWLING_COLUMNS = [
  { key: "playerName", header: "Player Name", width: "22%" },
  { key: "teamName", header: "Team Name", width: "15%" },
  { key: "bowlingStyle", header: "Bowling Style", width: "15%" },
  { key: "mat", header: "Mat", width: "6%" },
  { key: "inns", header: "Inns", width: "6%" },
  { key: "overs", header: "Overs", width: "8%" },
  { key: "runs", header: "Runs", width: "8%" },
  { key: "wickets", header: "Wickets", width: "8%" },
  { key: "highest", header: "Highest", width: "10%" },
  { key: "maidens", header: "Maidens", width: "8%" },
  { key: "avg", header: "Avg", width: "8%" },
  { key: "econ", header: "Econ", width: "8%" },
  { key: "sr", header: "SR", width: "8%" },
] as const;

export function BowlingStatsPanel({ stats, className = "" }: BowlingStatsPanelProps) {
  if (!stats) {
    return (
      <div className={`stats-panel ${className}`}>
        <div className="panel text-center py-12">
          <div className="text-gold/50 text-4xl mb-3">🎯</div>
          <p className="text-secondary text-lg">No previous season bowling statistics available</p>
          <p className="text-muted text-sm mt-1">Statistics will appear here once imported</p>
        </div>
      </div>
    );
  }

  const rowData = [
    { key: "playerName", value: stats.playerName, isName: true },
    { key: "teamName", value: stats.teamName },
    { key: "bowlingStyle", value: stats.bowlingStyle },
    { key: "mat", value: stats.mat.toString() },
    { key: "inns", value: stats.inns.toString() },
    { key: "overs", value: stats.overs.toString() },
    { key: "runs", value: stats.runs.toLocaleString() },
    { key: "wickets", value: stats.wickets.toString(), highlight: true },
    { key: "highest", value: stats.highest, highlight: true },
    { key: "maidens", value: stats.maidens.toString() },
    { key: "avg", value: stats.avg.toFixed(2), highlight: true },
    { key: "econ", value: stats.econ.toFixed(2) },
    { key: "sr", value: stats.sr.toFixed(2) },
  ];

  const columnWidths = BOWLING_COLUMNS.map(c => c.width).join(" ");

  return (
    <div className={`stats-panel ${className}`}>
      {/* Header */}
      <div className="stats-header" style={{ gridTemplateColumns: columnWidths }}>
        {BOWLING_COLUMNS.map((col) => (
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