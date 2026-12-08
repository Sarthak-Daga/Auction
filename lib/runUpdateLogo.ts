/**
 * Run TypeScript configuration script to update team logos in Excel file
 */

import * as XLSX from "xlsx";

const TEAM_LOGOS: Record<string, string> = {
  "Maheshwari Royals": "main.png",
  "Kabra Kings": "main.png",
  "Sourabh Warriors": "main.png",
  "Aaradhya Superstars": "main.png",
  "Raju Riders": "main.png",
  "Sunny Spartans": "main.png",
  "Lathi Lions": "main.png",
  "Royal Challengers Dewas": "main.png",
};

try {
  const teamsPath = "data/teams.xlsx";

  const workbook = XLSX.readFile(teamsPath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet);

  const updatedData = data.map((team: any) => {
    const teamName = team.TeamName || "";
    const logo = TEAM_LOGOS[teamName] || "";

    return {
      ...team,
      TeamName: teamName,
      Logo: logo,
    };
  });

  const newSheet = XLSX.utils.json_to_sheet(updatedData);
  const newWorkbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Teams");

  XLSX.writeFile(newWorkbook, teamsPath);

  console.log("✓ Team logos updated successfully");
} catch (error) {
  console.error("XLSX file not found or error:", error);
  process.exit(1);
}
