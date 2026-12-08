import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { promises as fs } from "fs";
import path from "path";

export async function GET() {
  try {
    // READ PLAYERS
    const playersPath = path.join(process.cwd(), "data", "players.xlsx");
    const playersBuffer = await fs.readFile(playersPath);
    const playersWorkbook = XLSX.read(playersBuffer);
    const playersSheet = playersWorkbook.Sheets[playersWorkbook.SheetNames[0]];
    const playersData = XLSX.utils.sheet_to_json(playersSheet);

    // READ TEAMS
    const teamsPath = path.join(process.cwd(), "data", "teams.xlsx");
    const teamsBuffer = await fs.readFile(teamsPath);
    const teamsWorkbook = XLSX.read(teamsBuffer);
    const teamsSheet = teamsWorkbook.Sheets[teamsWorkbook.SheetNames[0]];
    const teamsData = XLSX.utils.sheet_to_json(teamsSheet);

    return NextResponse.json({
      success: true,
      players: playersData,
      teams: teamsData,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: `${error}` });
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as "registration" | "batting" | "bowling";

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" });
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    if (type === "registration") {
      return handleRegistrationImport(data);
    } else if (type === "batting") {
      return handleBattingStatsImport(data);
    } else if (type === "bowling") {
      return handleBowlingStatsImport(data);
    }

    return NextResponse.json({ success: false, error: "Invalid import type" });
  } catch (error) {
    return NextResponse.json({ success: false, error: `${error}` });
  }
}

function handleRegistrationImport(data: any[]) {
  // Map registration fields to auction player structure
  const players = data.map((row, index) => {
    const name = row.name || row.Name || row["Player Name"] || "";
    const role = row.role || row.Role || "All Rounder";
    const basePrice = Number(row.basePrice || row.BasePrice || row["Base Price"] || 2000);
    const photoFile = row.photoFile || row.PhotoFile || row.photo_path || "";
    const phone = row.phone || row.PhoneNumber || row.phone_number || "";

    // Generate photo filename if not provided
    const finalPhotoFile = photoFile || `${index + 1}.jpg`;

    return {
      SNo: index + 1,
      Name: name,
      Role: role,
      BasePrice: basePrice,
      PhotoFile: finalPhotoFile,
      PhoneNumber: phone,
      soldPrice: undefined,
      unsoldCount: 0,
      status: "available" as const,
    };
  }).filter((p) => p.Name); // Filter out rows without names

  // Save to players.xlsx
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(players);
  XLSX.utils.book_append_sheet(workbook, sheet, "Players");

  const playersPath = path.join(process.cwd(), "data", "players.xlsx");
  XLSX.writeFile(workbook, playersPath);

  return NextResponse.json({
    success: true,
    players,
    message: `Imported ${players.length} players`,
  });
}

function handleBattingStatsImport(data: any[]) {
  // Batting stats fields as specified
  const battingStats = data.map((row) => ({
    playerId: row.playerId || row["Player ID"] || "",
    playerName: row.playerName || row["Player Name"] || row.Name || "",
    teamName: row.teamName || row["Team Name"] || "",
    battingHand: row.battingHand || row["Batting Hand"] || "Right",
    mat: Number(row.mat || row.Mat || 0),
    inns: Number(row.inns || row.Inns || 0),
    runs: Number(row.runs || row.Runs || 0),
    balls: Number(row.balls || row.Balls || 0),
    highest: row.highest || row.Highest || "",
    notOut: Number(row.notOut || row["Not Out"] || row["N/O"] || 0),
    avg: Number(row.avg || row.Avg || 0),
    sr: Number(row.sr || row.SR || 0),
    fours: Number(row.fours || row["4s"] || 0),
    sixes: Number(row.sixes || row["6s"] || 0),
    fifties: Number(row.fifties || row["50s"] || 0),
    hundreds: Number(row.hundreds || row["100s"] || 0),
  })).filter((s) => s.playerName);

  // Save to batting_stats.xlsx
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(battingStats);
  XLSX.utils.book_append_sheet(workbook, sheet, "BattingStats");

  const statsPath = path.join(process.cwd(), "data", "batting_stats.xlsx");
  XLSX.writeFile(workbook, statsPath);

  return NextResponse.json({
    success: true,
    stats: battingStats,
    message: `Imported ${battingStats.length} batting records`,
  });
}

function handleBowlingStatsImport(data: any[]) {
  // Bowling stats fields as specified
  const bowlingStats = data.map((row) => ({
    playerId: row.playerId || row["Player ID"] || "",
    playerName: row.playerName || row["Player Name"] || row.Name || "",
    teamName: row.teamName || row["Team Name"] || "",
    bowlingStyle: row.bowlingStyle || row["Bowling Style"] || "",
    mat: Number(row.mat || row.Mat || 0),
    inns: Number(row.inns || row.Inns || 0),
    overs: Number(row.overs || row.Overs || 0),
    runs: Number(row.runs || row.Runs || 0),
    wickets: Number(row.wickets || row.Wickets || 0),
    highest: row.highest || row.Highest || "",
    maidens: Number(row.maidens || row.Maidens || 0),
    avg: Number(row.avg || row.Avg || 0),
    econ: Number(row.econ || row.Econ || 0),
    sr: Number(row.sr || row.SR || 0),
  })).filter((s) => s.playerName);

  // Save to bowling_stats.xlsx
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(bowlingStats);
  XLSX.utils.book_append_sheet(workbook, sheet, "BowlingStats");

  const statsPath = path.join(process.cwd(), "data", "bowling_stats.xlsx");
  XLSX.writeFile(workbook, statsPath);

  return NextResponse.json({
    success: true,
    stats: bowlingStats,
    message: `Imported ${bowlingStats.length} bowling records`,
  });
}