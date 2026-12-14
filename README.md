# MPL4 Auction Management System

A real-time cricket auction management application built for **MPL4**. It provides an interface for conducting player auctions, managing team budgets and squads, displaying live auction information, and monitoring team balances.

The application is built with Next.js, TypeScript, and Tailwind CSS.

---

## Table of Contents

1. [Features](#features)
2. [Technology Stack](#technology-stack)
3. [Getting Started](#getting-started)
4. [Application Pages](#application-pages)
5. [How to Conduct an Auction](#how-to-conduct-an-auction)
6. [Team Budget and Maximum Bid](#team-budget-and-maximum-bid)
7. [Player and Team Data](#player-and-team-data)
8. [Player Statistics](#player-statistics)
9. [Live Synchronization](#live-synchronization)
10. [Project Structure](#project-structure)

---

## Features

- Live player auction management.
- Team selection and bid management.
- Automatic deduction of team balances after a successful purchase.
- Automatic tracking of squad sizes and remaining player slots.
- Maximum bid calculation based on the remaining squad requirements.
- Player statistics from historical batting and bowling databases.
- Dedicated auction display for the audience.
- Audience page showing team squads and purchased players.
- Organiser dashboard showing all teams and their available budgets.
- Automatic synchronization between the controller, display, audience, and organiser pages.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Node.js | Runtime environment |
| Excel / XLSX | Player, team, and statistics data |
| BroadcastChannel API | Browser-based synchronization |
| Local Storage | Local auction state synchronization |
| API Routes | Server-side state sharing |

---

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js (LTS recommended)
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/Sarthak-Daga/Auction.git
```

Navigate to the project directory:

```bash
cd Auction
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Production Build

To create a production build:

```bash
npm run build
```

To start the production server:

```bash
npm run start
```

---

## Application Pages

The application provides separate interfaces for different participants involved in the auction.

### 1. Home — `/`

The main landing page of the application.

Use this page to access the different application interfaces.

### 2. Controller — `/controller`

**Intended for:** Auction operators.

This is the primary interface used to conduct the auction.

The controller is responsible for managing the auction state and performing auction operations.

Its responsibilities include:

- Managing the player currently being auctioned.
- Managing the current bid.
- Selecting the team purchasing a player.
- Finalizing bids before awarding a player.
- Awarding players to teams.
- Updating team balances and squad sizes.
- Managing the remaining player list.
- Broadcasting updated auction information.

The controller is the authoritative interface for auction operations.

### 3. Main Auction Display — `/display`

**Intended for:** Audience viewing on the main display screen.

This page presents the live auction information in a large-screen-friendly layout.

It displays information about the current player and the ongoing auction, including:

- Player name and number.
- Player photograph.
- Playing role.
- Base price.
- Current bid.
- Leading team.
- Relevant historical player statistics.
- Live auction status.

The display is intended to be viewed by the audience and is not used to operate the auction.

### 4. Audience Dashboard — `/audience`

**Intended for:** Audience members using mobile phones.

This page provides a team-wise overview of the auction results.

Users can select a team and view:

- Current team balance.
- Current squad size.
- Maximum squad capacity.
- Remaining player slots.
- Maximum bid allowed.
- Minimum required budget reserve.
- Players purchased by the team.
- Individual sold prices.

The audience dashboard does not control bidding.

It automatically fetches the latest auction state every two seconds.

### 5. Organiser Dashboard — `/organiser`

**Intended for:** Announcers and auction organisers.

This page displays every team together in a single table.

The table contains:

| Column | Description |
|---|---|
| Team | Team name |
| Max Bid Allowed | Maximum amount the team can spend on the next player |
| Current Balance | Remaining team budget |
| Squad Size | Number of players purchased versus maximum capacity |
| Players Remaining | Number of unfilled squad slots |

The maximum bid is highlighted to help announcers quickly identify how much each team can safely bid.

This page automatically refreshes its information every two seconds.

---

## How to Conduct an Auction

### Step 1 — Prepare the data

Before starting the auction, ensure that the player and team Excel files are available in the expected data location.

The player database should contain the player information required by the auction application.

The team database should contain the team names, initial balances, and squad capacities.

### Step 2 — Start the application

Run the Next.js application and open the controller page.

```text
http://localhost:3000/controller
```

### Step 3 — Start auctioning players

Use the controller to manage the current player and the bidding process.

The current bid is managed through the controller's bidding interface.

### Step 4 — Finalize the bid

Once bidding has concluded, finalize the bid before awarding the player.

### Step 5 — Award the player

Select the purchasing team and award the player.

On a successful purchase:

1. The player's sold price is recorded.
2. The purchasing team is recorded.
3. The team's balance is reduced.
4. The player's details are added to the team's squad.
5. The team's purchased-player count is incremented.
6. The player is removed from the remaining player list.
7. The updated auction state is broadcast to the other pages.

### Step 6 — Continue the auction

Continue with the next available player.

The display, audience dashboard, and organiser dashboard automatically receive updated information.

---

## Team Budget and Maximum Bid

The application calculates the maximum amount a team can spend while reserving enough money to purchase its remaining required players.

The minimum base price is:

```text
₹2,000
```

The calculation is:

```text
Players Left = Max Players - Players Taken

Minimum Reserve = Players Left × ₹2,000

Maximum Bid Allowed = Current Balance - Minimum Reserve
```

For example:

| Parameter | Value |
|---|---:|
| Current Balance | ₹50,000 |
| Maximum Squad | 8 |
| Players Purchased | 5 |
| Players Remaining | 3 |
| Minimum Reserve | ₹6,000 |
| Maximum Bid Allowed | ₹44,000 |

Therefore, the team can spend up to ₹44,000 on its next player while retaining enough money for its remaining three squad slots.

The maximum bid is recalculated whenever the team's balance or squad size changes.

**Important:** The maximum bid is not the team's current balance. It is the amount available after reserving the minimum required budget for unfilled squad slots.

---

## Player and Team Data

The auction application uses Excel files as its data source.

The main data files include:

```text
data/
├── players.xlsx
├── teams.xlsx
├── Batting_MPL.xlsx
└── Bowling_MPL.xlsx
```

### players.xlsx

Contains the player information used during the auction.

### teams.xlsx

Contains team information, including:

- Team name.
- Initial balance.
- Maximum squad capacity.

### Importing Data

The application provides an import API:

```text
/api/import
```

Player and team data can be imported using the supported Excel/CSV import workflow.

Make sure the source files follow the expected column structure before importing them.

---

## Player Statistics

Historical player statistics are maintained separately from the auction player database.

The application uses two consolidated databases:

- `Batting_MPL.xlsx`
- `Bowling_MPL.xlsx`

These files contain historical batting and bowling performances.

The player name is used to find the corresponding historical statistics.

If a player's statistics cannot be found, the application should display an appropriate missing-statistics message rather than displaying incorrect data.

The statistics are intended to provide useful historical information during the auction.

---

## Live Synchronization

The application uses multiple synchronization mechanisms to keep the different interfaces updated.

### Browser-based synchronization

The application uses:

- `BroadcastChannel`
- `localStorage`

These mechanisms support synchronization between pages running in the same browser environment.

### Server-side synchronization

The application also uses a server-side auction state store.

The controller publishes the latest auction state to:

```text
/api/auction-state
```

The API provides the latest state to other application pages.

The audience and organiser pages fetch the latest state every two seconds.

### Synchronization flow

```text
             CONTROLLER
                  |
                  |
          Auction State Update
                  |
          /api/auction-state
                  |
          Server-side State Store
                  |
       +----------+----------+
       |          |          |
       v          v          v
    DISPLAY    AUDIENCE   ORGANISER
```

The controller is responsible for changing the auction state.

The other interfaces consume the published state and display the latest information.

**Note:** The browser-based BroadcastChannel and localStorage mechanisms are browser-scoped. The server-side synchronization endpoint is used to share auction state between separately opened pages and devices accessing the same application server.

---

## Project Structure

A simplified overview of the main application structure:

```text
Auction/
│
├── app/
│   ├── page.tsx
│   │
│   ├── controller/
│   │   └── page.tsx
│   │
│   ├── display/
│   │   └── page.tsx
│   │
│   ├── audience/
│   │   └── page.tsx
│   │
│   ├── organiser/
│   │   └── page.tsx
│   │
│   └── api/
│       ├── import/
│       │   └── route.ts
│       │
│       └── auction-state/
│           └── route.ts
│
├── components/
│   └── controller/
│       └── TeamSelection.tsx
│
├── data/
│   ├── players.xlsx
│   ├── teams.xlsx
│   ├── Batting_MPL.xlsx
│   └── Bowling_MPL.xlsx
│
├── lib/
│   ├── types.ts
│   └── server/
│       └── auction-sync.ts
│
├── public/
│
├── package.json
└── README.md
```

The structure above highlights the primary application files. Additional components and utility files may exist in the repository.

---

## Important Notes

- Always verify the player and team data before starting an auction.
- Keep the historical batting and bowling databases updated.
- Use the controller for all auction operations.
- Do not use the audience or organiser dashboards to modify auction data.
- Verify the maximum bid before announcing or accepting a team's bid.
- Keep the application server running throughout the auction.
- All connected devices must access the same running application server for server-side synchronization.

---

## Project

**MPL4 Auction Management System**

Developed by **Sarthak Daga**

GitHub: https://github.com/Sarthak-Daga/Auction
