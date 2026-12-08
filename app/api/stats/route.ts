import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

export const runtime = "nodejs";

function cleanRows(buffer: Buffer, headerRow: number) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    range: headerRow,
    defval: "",
  });

  return rows.map((row) => {
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      const cleanKey = key.trim();
      cleaned[cleanKey] = typeof value === "string" ? value.trim() : value;
    }
    return cleaned;
  }).filter((row) => String(row["Player Name"] || "").trim());
}

export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), "data");
    const battingBuffer = await fs.readFile(path.join(dataDir, "batting_MPL2.xlsx"));
    const bowlingBuffer = await fs.readFile(path.join(dataDir, "Bowling_MPL2.xlsx"));

    // The supplied workbooks have title/blank rows before their actual headers.
    const battingStats = cleanRows(battingBuffer, 4);
    const bowlingStats = cleanRows(bowlingBuffer, 3);

    return NextResponse.json({ success: true, battingStats, bowlingStats });
  } catch (error) {
    console.error("Stats loading failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not load MPL2 statistics. Check the Excel files in /data." },
      { status: 500 }
    );
  }
}
