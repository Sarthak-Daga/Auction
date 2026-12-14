import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { promises as fs } from "fs";
import path from "path";

async function readExcelSheet(fileName: string, sheetName?: string) {
  const filePath = path.join(process.cwd(), "data", fileName);
  const buffer = await fs.readFile(filePath);
  const workbook = XLSX.read(buffer);

  const selectedSheet = sheetName
    ? workbook.Sheets[sheetName]
    : workbook.Sheets[workbook.SheetNames[0]];

  if (!selectedSheet) {
    throw new Error(
      `Sheet "${sheetName}" not found in ${fileName}. Available sheets: ${workbook.SheetNames.join(", ")}`
    );
  }

  return XLSX.utils
    .sheet_to_json<any>(selectedSheet, {
      defval: "",
      raw: true,
    })
    .map((row) =>
      Object.fromEntries(
        Object.entries(row).map(([key, value]) => [
          key.trim(),
          value,
        ])
      )
    );
}

const parseBattingStats = (data: any[]) =>
  data
    .map((row) => ({
      playerId: String(row.playerId || row["Player ID"] || ""),
      playerName: String(
        row.playerName || row["Player Name"] || row.Name || ""
      ).trim(),
      mat: Number(row.mat ?? row.Mat ?? 0),
      inns: Number(row.inns ?? row.Inns ?? 0),
      runs: Number(row.runs ?? row.Runs ?? 0),
      balls: Number(row.balls ?? row.Balls ?? 0),
      highest: String(row.highest ?? row.Highest ?? ""),
      notOut: Number(row.notOut ?? row["Not Out"] ?? row["N/O"] ?? 0),
      avg: Number(row.avg ?? row.Avg ?? 0),
      sr: Number(row.sr ?? row.SR ?? 0),
      fours: Number(row.fours ?? row["4s"] ?? 0),
      sixes: Number(row.sixes ?? row["6s"] ?? 0),
      fifties: Number(row.fifties ?? row["50s"] ?? 0),
      hundreds: Number(row.hundreds ?? row["100s"] ?? 0),
    }))
    .filter((stat) => stat.playerName);


const parseBowlingStats = (data: any[]) =>
  data
    .map((row) => ({
      playerId: String(row.playerId || row["Player ID"] || ""),
      playerName: String(
        row.playerName || row["Player Name"] || row.Name || ""
      ).trim(),
      teamName: String(row.teamName || row["Team Name"] || ""),
      bowlingStyle: row.bowlingStyle || row["Bowling Style"] || "",
      mat: Number(row.mat ?? row.Mat ?? 0),
      inns: Number(row.inns ?? row.Inns ?? 0),
      overs: Number(row.overs ?? row.Overs ?? 0),
      runs: Number(row.runs ?? row.Runs ?? 0),
      wickets: Number(row.wickets ?? row.Wickets ?? row.Wicket ?? 0),
      highest: String(row.highest ?? row.Highest ?? ""),
      maidens: Number(row.maidens ?? row.Maidens ?? row.Maiden ?? 0),
      avg: Number(row.avg ?? row.Avg ?? 0),
      econ: Number(row.econ ?? row.Econ ?? 0),
      sr: Number(row.sr ?? row.SR ?? 0),
    }))
    .filter((stat) => stat.playerName);

    
export async function GET() {
  try {
    const [playersData, teamsData, battingRows, bowlingRows] =
      await Promise.all([
        readExcelSheet("players.xlsx", "MPL4"),
        readExcelSheet("teams.xlsx"),
        readExcelSheet("Batting_MPL.xlsx", "Consolidated"),
        readExcelSheet("Bowling_MPL.xlsx", "Consolidated"),
      ]);

    return NextResponse.json({
      success: true,
      players: playersData,
      teams: teamsData,
      battingStats: parseBattingStats(battingRows),
      bowlingStats: parseBowlingStats(bowlingRows),
    });
  } catch (error) {
    console.error("Auction data import error:", error);

    return NextResponse.json(
      { success: false, error: `${error}` },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const type = formData.get("type");

    // Registration remains a manual Excel upload.
    if (type !== "registration") {
      return NextResponse.json(
        {
          success: false,
          error: "Only registration Excel uploads are supported.",
        },
        { status: 400 },
      );
    }

    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No registration file provided" },
        { status: 400 },
      );
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils
      .sheet_to_json(sheet, {
        defval: "",
        raw: true,
      })
      .map((row: any) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [key.trim(), value]),
        ),
      );

    const players = data
      .map((row, index) => {
        const name = row.name || row.Name || row["Player Name"] || "";
        const role = row.role || row.Role || "All Rounder";
        const basePrice = Number(
          row.basePrice || row.BasePrice || row["Base Price"] || 2000,
        );
        const photoFile =
          row.photoFile || row.PhotoFile || row.photo_path || "";

        return {
          SNo: index + 1,
          Name: String(name).trim(),
          Role: role,
          BasePrice: basePrice,
          PhotoFile: photoFile || `${index + 1}.jpg`,
          PhoneNumber: row.phone || row.PhoneNumber || row.phone_number || "",
          soldPrice: undefined,
          unsoldCount: 0,
          status: "available" as const,
        };
      })
      .filter((player) => player.Name);

    const outputWorkbook = XLSX.utils.book_new();
    const outputSheet = XLSX.utils.json_to_sheet(players);
    XLSX.utils.book_append_sheet(outputWorkbook, outputSheet, "Players");

    const playersPath = path.join(process.cwd(), "data", "players.xlsx");
    XLSX.writeFile(outputWorkbook, playersPath);

    return NextResponse.json({
      success: true,
      players,
      message: `Imported ${players.length} players`,
    });
  } catch (error) {
    console.error("Registration import error:", error);

    return NextResponse.json(
      { success: false, error: `${error}` },
      { status: 500 },
    );
  }
}
