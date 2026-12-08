/**
 * Helper script to update teams.xlsx with team logos
 *
 * Run this script to add logo information to the teams.xlsx file.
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

export function updateTeamLogos() {
  const teamsPath = "./data/teams.xlsx";

  try {
    // Read existing teams data
    const workbook = XLSX.readFile(teamsPath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    // Update each team with its logo
    const updatedData = data.map((team: any) => {
      const teamName = team.TeamName || team["Team Name"] || "";
      const logo = TEAM_LOGOS[teamName];

      return {
        ...team,
        TeamName: teamName,
        Logo: logo || "",
      };
    });

    // Write back to Excel
    const newSheet = XLSX.utils.json_to_sheet(updatedData);
    const newWorkbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Teams");

    XLSX.writeFile(newWorkbook, teamsPath);

    console.log("✅ Team logos updated successfully!");
    console.log("Teams with logos:", Object.entries(TEAM_LOGOS).map(([name, logo]) => `  ${name} → ${logo}`).join("\n"));

  } catch (error) {
    console.error("❌ Error updating team logos:", error);
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  updateTeamLogos();
}
