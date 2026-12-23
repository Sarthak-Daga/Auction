/**
 * MPL4 Auction - Type Definitions
 *
 * Separates data into three logical categories as specified:
 * A. Registration Data (from separate registration app)
 * B. Historical Performance (batting/bowling stats from previous seasons)
 * C. Auction State (base price, bids, sold status, team assignments)
 */

// ============================================
// A. REGISTRATION DATA (from registration app export)
// ============================================

export interface RegistrationPlayer {
  // Core identification
  name: string;
  phone: string;
  role: PlayerRole;
  age?: number;
  tshirt_size?: string;

  // Photo handling - may be Supabase storage path or local filename
  photo_path?: string;

  // Payment info (private, not shown on display)
  payment_method?: string;
  payment_screenshot_path?: string;
  payment_status?: 'pending' | 'confirmed' | 'rejected';

  // Metadata
  created_at?: string;
  registration_id?: string;

  // Internal mapping
  _serialNumber?: number; // Assigned during import
  _basePrice?: number;    // Set during import
}

export type PlayerRole =
  | 'All Rounder'
  | 'Batting'
  | 'Bowling'
  | 'Wicketkeeper';

// ============================================
// B. HISTORICAL PERFORMANCE DATA (previous seasons)
// ============================================

export interface BattingStatistics {
  playerId: string; // Stable identifier to match with player
  playerName: string;
  teamName: string;
  battingHand: 'Right' | 'Left';
  mat: number;
  inns: number;
  runs: number;
  balls: number;
  highest: string; // e.g., "85*" or "102"
  notOut: number;
  avg: number;
  sr: number; // Strike rate
  fours: number;
  sixes: number;
  fifties: number;
  hundreds: number;
}

export interface BowlingStatistics {
  playerId: string; // Stable identifier to match with player
  playerName: string;
  teamName: string;
  bowlingStyle: string; // e.g., "Right-arm medium", "Left-arm spin"
  mat: number;
  inns: number;
  overs: number;
  runs: number;
  wickets: number;
  highest: string; // e.g., "4/12"
  maidens: number;
  avg: number;
  econ: number;
  sr: number; // Strike rate (balls per wicket)
}

export interface HistoricalStats {
  batting?: BattingStatistics;
  bowling?: BowlingStatistics;
}

// ============================================
// C. AUCTION STATE (runtime auction data)
// ============================================

export interface AuctionPlayer {
  // From registration data
  SNo: number;
  Name: string;
  Role: PlayerRole;
  PhoneNumber?: string;
  PhotoFile: string; // Local filename in /public/players/

  // Auction-specific
  BasePrice: number;
  soldPrice?: number;
  unsoldCount?: number;
  status?: 'available' | 'sold' | 'unsold';
  awardedTeam?: string;

  // Optional: linked historical stats
  historicalStats?: HistoricalStats;
}

export interface AuctionTeam {
  TeamName: string;
  Captain: string;
  Balance: number;
  players: AuctionPlayer[];
  MaxPlayers : number;
  playersTaken: number;
  logo?: string | null; // Optional team logo filename
}

export interface AuctionState {
  players: AuctionPlayer[];
  teams: AuctionTeam[];
  currentIndex: number;
  currentPlayer: AuctionPlayer | null;
  currentBid: number;
  showIntro: boolean;
  displayMode?: "auction" | "team-squads";
}

// ============================================
// IMPORT / MAPPING TYPES
// ============================================

export interface ImportColumnMapping {
  // Registration fields -> Auction fields
  sNo?: string;
  name: string;
  role?: string;
  basePrice?: string;
  photoFile?: string;
  phoneNumber?: string;
}

export interface ImportPreviewRow {
  rowIndex: number;
  valid: boolean;
  errors: string[];
  data: Partial<AuctionPlayer>;
  originalRow: Record<string, any>;
}

export interface ImportResult {
  success: boolean;
  players: AuctionPlayer[];
  errors: ImportPreviewRow[];
  summary: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
  };
}

export interface StatsImportResult {
  success: boolean;
  battingStats: BattingStatistics[];
  bowlingStats: BowlingStatistics[];
  matchedPlayers: number;
  unmatchedRows: number;
  errors: string[];
}

// ============================================
// UI STATE TYPES
// ============================================

export interface DisplayState {
  currentPlayer: AuctionPlayer | null;
  currentBid: number;
  teams: AuctionTeam[];
  showIntro: boolean;
}

export interface ControllerState {
  players: AuctionPlayer[];
  teams: AuctionTeam[];
  currentIndex: number;
  currentPlayer: AuctionPlayer | null;
  currentBid: number;
  increment: number;
  bidFinalized: boolean;
  searchNo: string;
  baseOverride: number | '';
  showResetModal: boolean;
  showIntro: boolean;
  resetCode: string;
}