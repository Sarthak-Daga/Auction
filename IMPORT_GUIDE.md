# MPL4 Auction - Import Guide

## Overview

This guide explains how to import player data from the registration application and historical statistics for the display.

---

## Part 1: Player Registration Import

### What to Export

Export your registration application's player data as CSV or Excel with columns:

| Field | Example Value | Required |
|-------|---------------|----------|
| `name` | "Prince Bhutada" | Yes |
| `role` | "All Rounder" | Yes |
| `base_price` | 2000 | Yes |
| `photo_file` | "1.jpg" or storage path | Optional |
| `phone` | "9977888157" | Optional |

**Note:** The photo file should be exported as the local filename (e.g., "1.jpg") if it exists in the `public/players/` directory. If using Supabase storage, export the relative path (e.g., "uploads/players/1.jpg") and ensure the file is copied to `public/players/` locally.

### Import Process

1. Open the Controller (http://localhost:3000/controller)
2. Scroll to "Auction Management" → "Import Data" section
3. Click on **Player Registrations** card
4. Select your CSV or Excel file
5. Review the preview (shows first 10 rows)
6. Click "Confirm Import"

### Data Mapping

The import automatically maps columns (case-insensitive) to the auction format:

- `name`, `Name`, `Player Name` → `Name`
- `role`, `Role` → `Role`
- `base_price`, `basePrice`, `Base Price` → `BasePrice`
- `photo_file`, `PhotoFile`, `photo_path` → `PhotoFile`
- `phone`, `PhoneNumber`, `phone_number` → `PhoneNumber`

---

## Part 2: Historical Statistics Import

### Historical Statistical Fields

The display supports imports with the following fields:

#### Batting Statistics

| Field | Description |
|-------|-------------|
| `playerName` / `Player Name` / `Name` | Full name |
| `teamName` / `Team Name` | Player's previous team |
| `battingHand` / `Batting Hand` | "Right" or "Left" |
| `mat` / `Mat` | Matches played |
| `inns` / `Inns` | Innings batted |
| `runs` | Total runs |
| `balls` | Balls faced |
| `highest` / `Highest` | Highest score (e.g., "85*") |
| `notOut` / "N/O" / "Not Out" | Number of not-outs |
| `avg` | Batting average |
| `sr` / `Strike Rate` | strike rate |
| `fours` / `4s` | Number of fours |
| `sixes` / `6s` | Number of sixes |
| `fifties` / `50s` | Fifties scored |
| `hundreds` / `100s` | Hundreds scored |

#### Bowling Statistics

| Field | Description |
|-------|-------------|
| `playerName` / `Player Name` / `Name` | Full name |
| `teamName` / `Team Name` | Player's previous team |
| `bowlingStyle` / `Bowling Style` | e.g., "Right-arm medium" |
| `mat` / `Mat` | Matches played |
| `inns` / `Inns` | Innings bowled |
| `overs` / `Overs` | Bowling overs |
| `runs` | Runs conceded |
| `wickets` | Wickets taken |
| `highest` / `Highest` | Best bowling figure (e.g., "4/12") |
| `maidens` | Maidens conceded |
| `avg` | Bowling average |
| `econ` | Economy rate |
| `sr` / `Strike Rate` | Balls per wicket |

### Import Process

1. Open the Controller
2. Scroll to "Auction Management" → "Import Data" section
3. Click on **Batting Statistics** card
4. Select your batting stats Excel/CSV
5. Review the preview (shows first 5 rows)
6. Click "Confirm Import"

### Matching to Players

The current implementation imports the statistics into `data/batting_stats.xlsx` and `data/bowling_stats.xlsx`. To display them on the display page:

1. Export the statistics files with player names
2. The import handler expects `playerId` or `playerName` to match players
3. The controller can parse these stats and attach them to player objects

**Future Enhancement:** To fully integrate stats matching, the display should read the stats files and match players by name (case-insensitive comparison).

---

## Part 3: Teams with Logos

### File locations

Team logos should be placed in `public/logos/ Teams logos are already set to use `main.png` for all teams.

---

## Part 4: Stats Display

Once imported, batting and bowling statistics appear in a compact broadcast-style table on the display page:

- **Player Name** - Player's full name
- **Team Name** - Previous team
- **Key Statistics** - Highlighted stats (Highest Score, Runs, Avg, SR, etc.)

If no statistics are available for a player, a clean message displays:

> "No previous season statistics available"
> "Statistics will appear here once imported"

---

## Troubleshooting

### Import Preview Shows Invalid Rows

- Check that required columns (`name`/`Name` and `role`/`Role`) are present
- Verify column names match the expected mappings (case-insensitive)
- Ensure your Excel spreadsheet doesn't have hidden blank columns at the top
- If using CSV, ensure proper encoding (UTF-8) and comma delimiters

### Player Photos Not Displaying

- Check if the photo filename matches files in `public/players/` directory
- Verify the filename with debug mode (check browser console for 404 errors)
- If using storage paths from Supabase, you need to copy the image files locally
- Default `default.png` will be used if no photo is specified

---

## File Structure After Import

```
data/
├── players.xlsx          // Updated with imported players
├── batting_stats.xlsx    // Imported batting records
├── bowling_stats.xlsx    // Imported bowling records
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────`

```

---

## Known Limitations

1. **Stats Matching** - Historical stats are imported but server-side matching logic needs to be completed
2. **Photos from Supabase** - Currently requires copying files locally to `public/players/`
3. **Case Sensitivity** - Player name matching for stats is case-insensitive but uses direct file storage (further enhancement needed to join stats to player objects)

---

## Next Steps

When you're ready to display historical statistics:

1. Import your batting and bowling stats files
2. Open the Display page
3. Navigate to a player who has imported stats
4. Batting and bowling panels will show the data in broadcast format
