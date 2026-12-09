
"use client";

type StatRow = object;

function value(row: StatRow | undefined, key: string) {
  if (!row) return "—";

  const v = (row as Record<string, unknown>)[key];

  if (v === undefined || v === null || v === "") {
    return "—";
  }

  // Format performance metrics to maximum 2 decimal places
  const decimalFields = ["avg", "sr", "econ"];

  if (decimalFields.includes(key) && typeof v === "number") {
    return String(Number(v.toFixed(2)));
  }

  return String(v);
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
      <div className="mpl-stat-heading">
        <span>{icon}</span>
        <h2>{title}</h2>
      </div>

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

export function PlayerStats({
  playerName,
  batting,
  bowling,
}: {
  playerName: string | null | undefined;
  batting?: StatRow;
  bowling?: StatRow;
}) {
  const battingHand = value(batting, "battingHand");
  const bowlingStyle = value(bowling, "bowlingStyle");

  return (
    <div className="mpl-stats-area">
      {(battingHand !== "—" || bowlingStyle !== "—") && (
        <div className="mpl-player-meta-line">
          {battingHand !== "—" && (
            <span>
              {battingHand === "RHB"
                ? "RIGHT HAND BATSMAN"
                : battingHand === "LHB"
                ? "LEFT HAND BATSMAN"
                : battingHand}
            </span>
          )}

          {battingHand !== "—" && bowlingStyle !== "—" && <i />}

          {bowlingStyle !== "—" && (
            <span>{bowlingStyle.toUpperCase()}</span>
          )}
        </div>
      )}

      <div className="mpl-stats-wrap">
        <StatPanel
          title="Batting Statistics · ALL-TIME"
          icon="🏏"
          emptyText="No previous batting statistics available"
          stats={[
            { label: "MATCHES", value: value(batting, "mat") },
            { label: "INNINGS", value: value(batting, "inns") },
            { label: "RUNS", value: value(batting, "runs") },
            { label: "BALLS", value: value(batting, "balls") },
            { label: "HIGHEST", value: value(batting, "highest") },
            { label: "NOT OUT", value: value(batting, "notOut") },
            { label: "AVERAGE", value: value(batting, "avg") },
            { label: "STRIKE RATE", value: value(batting, "sr") },
            { label: "4s", value: value(batting, "fours") },
            { label: "6s", value: value(batting, "sixes") },
            { label: "50s", value: value(batting, "fifties") },
            { label: "100s", value: value(batting, "hundreds") },
          ]}
        />

        <StatPanel
          title="Bowling Statistics · ALL-TIME"
          icon="🎯"
          emptyText="No previous bowling statistics available"
          stats={[
            { label: "MATCHES", value: value(bowling, "mat") },
            { label: "INNINGS", value: value(bowling, "inns") },
            { label: "OVERS", value: value(bowling, "overs") },
            { label: "RUNS", value: value(bowling, "runs") },
            { label: "WICKETS", value: value(bowling, "wickets") },
            { label: "HIGHEST", value: value(bowling, "highest") },
            { label: "MAIDENS", value: value(bowling, "maidens") },
            { label: "AVERAGE", value: value(bowling, "avg") },
            { label: "ECONOMY", value: value(bowling, "econ") },
            { label: "STRIKE RATE", value: value(bowling, "sr") },
          ]}
        />
      </div>
    </div>
  );
}
