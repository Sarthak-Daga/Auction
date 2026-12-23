import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

type Row = Record<string, string | number>;

export interface Batting {
  mat: number; inns: number; runs: number; highest: string;
  avg: string; sr: string; fours: number; sixes: number; fifties: number;
}

export interface Bowling {
  mat: number; overs: string; wickets: number; best: number;
  avg: string; econ: string; maidens: number;
}

export interface Captain {
  slug: string;
  team: string;
  name: string;
  photo: string | null;
  logo: string | null;
  matches: number;
  batting: Batting | null;
  bowling: Bowling | null;
  seasons: { label: string; batting: Batting | null; bowling: Bowling | null }[];
}

// Sheet names in each workbook, in season order.
const SEASONS = [
  { label: "Season 1", batting: "MPL1", bowling: "Sheet1" },
  { label: "Season 2", batting: "MPL2", bowling: "Sheet2" },
  { label: "Season 3", batting: "MPL3", bowling: "Sheet3" },
];

const simplify = (s: unknown) =>
  String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

function openWorkbook(file: string) {
  const buffer = readFileSync(path.join(process.cwd(), "data", file));
  return XLSX.read(buffer, { type: "buffer" });
}

// Finds the header row by one of its column names, so blank rows above it are fine.
function readTable(book: XLSX.WorkBook, sheetName: string, keyColumn: string): Row[] {
  const sheet = book.Sheets[sheetName];
  if (!sheet) return [];

  const grid = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, {
    header: 1,
    defval: "",
  });
  const start = grid.findIndex((r) => r.some((c) => String(c).trim() === keyColumn));
  if (start === -1) return [];

  const headers = grid[start].map((h) => String(h).trim());

  return grid.slice(start + 1).map((cells) => {
    const row: Row = {};
    headers.forEach((h, i) => {
      // Keep the first column when a header repeats.
      if (h && !(h in row)) {
        const v = cells[i];
        row[h] = typeof v === "string" ? v.trim() : v;
      }
    });
    return row;
  });
}

const num = (v: unknown) => Number(v) || 0;

const decimal = (v: unknown) => {
  const n = Number(v);
  return v === "" || Number.isNaN(n) ? "–" : String(Math.round(n * 100) / 100);
};

const toBatting = (r: Row): Batting => ({
  mat: num(r["Mat"]),
  inns: num(r["Inns"]),
  runs: num(r["Runs"]),
  highest: String(r["Highest"] ?? "–"),
  avg: decimal(r["Avg"]),
  sr: decimal(r["SR"]),
  fours: num(r["4s"]),
  sixes: num(r["6s"]),
  fifties: num(r["50s"]),
});

const toBowling = (r: Row): Bowling => ({
  mat: num(r["Mat"]),
  overs: String(r["Overs"] ?? "0"),
  wickets: num(r["Wickets"]),
  best: num(r["Highest"]),
  avg: num(r["Wickets"]) ? decimal(r["Avg"]) : "–",
  econ: decimal(r["Econ"]),
  maidens: num(r["Maidens"]),
});

// Matches a file to the team name, ignoring case, spaces and dashes.
// "RajuRiders.jpg" and "raju-riders.png" both match "Raju Riders".
function findImage(folder: string, team: string) {
  const dir = path.join(process.cwd(), "public", folder);
  if (!existsSync(dir)) return null;

  const file = readdirSync(dir).find(
    (f) =>
      /\.(png|jpe?g|webp|svg)$/i.test(f) &&
      simplify(path.parse(f).name) === simplify(team),
  );
  return file ? `/${folder}/${encodeURIComponent(file)}` : null;
}

export function getCaptains(): Captain[] {
  const teamBook = openWorkbook("teams.xlsx");
  const battingBook = openWorkbook("Batting_MPL.xlsx");
  const bowlingBook = openWorkbook("Bowling_MPL.xlsx");

  const teams = readTable(teamBook, teamBook.SheetNames[0], "TeamName").filter(
    (t) => t["TeamName"],
  );

  const table = (book: XLSX.WorkBook, sheet: string) =>
    readTable(book, sheet, "Player Name");

  return teams.map((t) => {
    const team = String(t["TeamName"]);
    const name = String(t["Captain"] || "To be announced");
    const find = (rows: Row[]) =>
      rows.find((r) => simplify(r["Player Name"]) === simplify(name));

    const seasons = SEASONS.map((s) => {
      const bat = find(table(battingBook, s.batting));
      const bowl = find(table(bowlingBook, s.bowling));
      return {
        label: s.label,
        batting: bat ? toBatting(bat) : null,
        bowling: bowl ? toBowling(bowl) : null,
      };
    });

    const bat = find(table(battingBook, "Consolidated"));
    const bowl = find(table(bowlingBook, "Consolidated"));
    const batting = bat ? toBatting(bat) : null;
    const bowling = bowl ? toBowling(bowl) : null;

    // The consolidated sheet drops the "*" (not out), so take it from the seasons.
    if (batting) {
      const scores = seasons.flatMap((s) => (s.batting ? [s.batting.highest] : []));
      const score = (h: string) => parseInt(h, 10) + (h.endsWith("*") ? 0.5 : 0);
      if (scores.length) {
        batting.highest = scores.reduce((a, b) => (score(b) > score(a) ? b : a));
      }
    }

    return {
      slug: team.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      team,
      name,
      photo: findImage("captains", team),
      logo: findImage("logos/teams", team),
      matches: Math.max(batting?.mat ?? 0, bowling?.mat ?? 0),
      batting,
      bowling,
      seasons,
    };
  });
}
