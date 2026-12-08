# MPL4 Auction UI update

## What changed
- Reworked `/display` into a broadcast-style player auction card inspired by the supplied reference.
- Removed the team-squad roster grid from the public display. The display now focuses on the selected player, previous-season stats, base price, current bid, and leading team (when the auction state can identify one).
- Reworked the controller layout so bid controls and team selection are not squeezed into a narrow sidebar. Team cards now use the full available width.
- Added `components/display/index.ts` and `components/controller/index.ts` barrel exports.
- Configured the `@/*` TypeScript alias to resolve from the project root.
- Added `/api/stats`, which reads the supplied MPL2 batting and bowling workbooks from `data/`.
- Replaced the display stats component so it matches player names and presents the original workbook fields without fabricating missing values.
- Team selection now checks affordability against the current bid, not only the player's base price.

## Historical stats source files
- `data/batting_MPL2.xlsx`
- `data/Bowling_MPL2.xlsx`

The API reads the batting header from row 5 and bowling header from row 4, matching the supplied workbook layouts.

## Run locally
```bash
npm install
npm run dev
```

Open `/controller` and `/display` in separate tabs of the same browser profile to use the existing BroadcastChannel synchronization.

## Verification note
The source edits were reviewed, but a production build could not be run in this environment because npm dependency installation did not complete. Run `npm run build` locally before the event.
