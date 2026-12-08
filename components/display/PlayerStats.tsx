"use client";

import { useEffect, useMemo, useState } from "react";

type StatRow = Record<string, string | number>;

function normalizeName(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, " ").trim();
}

function value(row: StatRow | undefined, key: string) {
  if (!row) return "—";
  const v = row[key];
  return v === undefined || v === null || v === "" ? "—" : String(v);
}

function StatPanel({
  title,
  icon,
  stats,
  emptyText,
}: {
  title: string;
  icon: string;
  stats: { label: string; value: string }[];
  emptyText: string;
}) {
  const hasStats = stats.some((item) => item.value !== "—");
  return (
    <section className="mpl-stat-panel">
      <div className="mpl-stat-heading"><span>{icon}</span><h2>{title}</h2></div>
      {hasStats ? (
        <div className="mpl-stat-grid">
          {stats.map((item) => (
            <div className="mpl-stat-cell" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      ) : (
        <div className="mpl-stat-empty">{emptyText}</div>
      )}
    </section>
  );
}

export function PlayerStats({ playerName }: { playerName: string | null | undefined }) {
  const [batting, setBatting] = useState<StatRow[]>([]);
  const [bowling, setBowling] = useState<StatRow[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data.success) return;
        setBatting(data.battingStats || []);
        setBowling(data.bowlingStats || []);
      })
      .catch((error) => console.error("Unable to load player statistics", error));
    return () => { active = false; };
  }, []);

  const battingRow = useMemo(
    () => batting.find((row) => normalizeName(String(row["Player Name"] || "")) === normalizeName(playerName || "")),
    [batting, playerName]
  );
  const bowlingRow = useMemo(
    () => bowling.find((row) => normalizeName(String(row["Player Name"] || "")) === normalizeName(playerName || "")),
    [bowling, playerName]
  );

  const battingHand = battingRow ? String(battingRow["Batting Hand"] || "").trim() : "";
  const bowlingStyle = bowlingRow ? String(bowlingRow["Bowling Style"] || "").trim() : "";

  return (
    <div className="mpl-stats-area">
      {(battingHand || bowlingStyle) && (
        <div className="mpl-player-meta-line">
          {battingHand && <span>{battingHand === "RHB" ? "RIGHT HAND BATSMAN" : battingHand === "LHB" ? "LEFT HAND BATSMAN" : battingHand}</span>}
          {battingHand && bowlingStyle && <i />}
          {bowlingStyle && <span>{bowlingStyle.toUpperCase()}</span>}
        </div>
      )}
      <div className="mpl-stats-wrap">
      <StatPanel
        title="Batting Statistics · MPL 2"
        icon="🏏"
        emptyText="No previous-season batting statistics available"
        stats={[
          { label: "MATCHES", value: value(battingRow, "Mat") },
          { label: "INNINGS", value: value(battingRow, "Inns") },
          { label: "RUNS", value: value(battingRow, "Runs") },
          { label: "BALLS", value: value(battingRow, "Balls") },
          { label: "HIGHEST", value: value(battingRow, "Highest") },
          { label: "NOT OUT", value: value(battingRow, "N/O") },
          { label: "AVERAGE", value: value(battingRow, "Avg") },
          { label: "STRIKE RATE", value: value(battingRow, "SR") },
          { label: "4s", value: value(battingRow, "4s") },
          { label: "6s", value: value(battingRow, "6s") },
          { label: "50s", value: value(battingRow, "50s") },
          { label: "100s", value: value(battingRow, "100s") },
        ]}
      />
      <StatPanel
        title="Bowling Statistics · MPL 2"
        icon="🎯"
        emptyText="No previous-season bowling statistics available"
        stats={[
          { label: "MATCHES", value: value(bowlingRow, "Mat") },
          { label: "INNINGS", value: value(bowlingRow, "Inns") },
          { label: "OVERS", value: value(bowlingRow, "Overs") },
          { label: "RUNS", value: value(bowlingRow, "Runs") },
          { label: "WICKETS", value: value(bowlingRow, "Wickets") },
          { label: "HIGHEST", value: value(bowlingRow, "Highest") },
          { label: "MAIDENS", value: value(bowlingRow, "Maidens") },
          { label: "AVERAGE", value: value(bowlingRow, "Avg") },
          { label: "ECONOMY", value: value(bowlingRow, "Econ") },
          { label: "STRIKE RATE", value: value(bowlingRow, "SR") },
        ]}
      />
      </div>
    </div>
  );
}
