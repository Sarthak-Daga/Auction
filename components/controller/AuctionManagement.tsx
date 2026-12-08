"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import * as XLSX from "xlsx";
import { AuctionPlayer, AuctionTeam } from "@/lib/types";

interface AuctionManagementProps {
  players: AuctionPlayer[];
  teams: AuctionTeam[];
  onExport: () => void;
  onReset: () => void;
  onImportRegistration: (file: File) => Promise<void>;
  onImportBattingStats: (file: File) => Promise<void>;
  onImportBowlingStats: (file: File) => Promise<void>;
  className?: string;
}

export function AuctionManagement({
  players,
  teams,
  onExport,
  onReset,
  onImportRegistration,
  onImportBattingStats,
  onImportBowlingStats,
  className = "",
}: AuctionManagementProps) {
  const [showImportModal, setShowImportModal] = useState<"registration" | "batting" | "bowling" | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any>(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "registration" | "batting" | "bowling") => {
    const file = e.target.files?.[0];
    if (file) {
      setImportFile(file);
      setShowImportModal(type);
      setImportError(null);
      // Generate preview
      generatePreview(file, type);
    }
  };

  const generatePreview = async (file: File, type: "registration" | "batting" | "bowling") => {
    setImportLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(sheet);

      if (type === "registration") {
        // Preview registration import
        const preview = data.slice(0, 10).map((row: any, idx: number) => ({
          rowIndex: idx + 1,
          name: row.name || row.Name || row["Player Name"] || "",
          role: row.role || row.Role || "",
          basePrice: row.basePrice || row.BasePrice || row["Base Price"] || 2000,
          photoFile: row.photoFile || row.PhotoFile || row.photo_path || "",
          phone: row.phone || row.PhoneNumber || row.phone_number || "",
          valid: !!(row.name || row.Name || row["Player Name"]),
        }));
        setImportPreview({ type, totalRows: data.length, preview });
      } else if (type === "batting") {
        const preview = data.slice(0, 5).map((row: any, idx: number) => ({
          rowIndex: idx + 1,
          playerName: row.playerName || row["Player Name"] || row.Name || "",
          teamName: row.teamName || row["Team Name"] || "",
          runs: row.runs || row.Runs || 0,
          valid: !!(row.playerName || row["Player Name"] || row.Name),
        }));
        setImportPreview({ type, totalRows: data.length, preview });
      } else if (type === "bowling") {
        const preview = data.slice(0, 5).map((row: any, idx: number) => ({
          rowIndex: idx + 1,
          playerName: row.playerName || row["Player Name"] || row.Name || "",
          teamName: row.teamName || row["Team Name"] || "",
          wickets: row.wickets || row.Wickets || 0,
          valid: !!(row.playerName || row["Player Name"] || row.Name),
        }));
        setImportPreview({ type, totalRows: data.length, preview });
      }
    } catch (err) {
      setImportError("Failed to read file. Please ensure it's a valid CSV or Excel file.");
    } finally {
      setImportLoading(false);
    }
  };

  const confirmImport = async () => {
    if (!importFile || !showImportModal) return;
    setImportLoading(true);
    setImportError(null);
    try {
      if (showImportModal === "registration") {
        await onImportRegistration(importFile);
      } else if (showImportModal === "batting") {
        await onImportBattingStats(importFile);
      } else if (showImportModal === "bowling") {
        await onImportBowlingStats(importFile);
      }
      setShowImportModal(null);
      setImportFile(null);
      setImportPreview(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImportLoading(false);
    }
  };

  return (
    <div className={`card panel ${className}`}>
      <h3 className="heading-sm text-gold mb-4">Auction Management</h3>

      {/* Import Section */}
      <div className="mb-6 p-4 bg-black/20 rounded-xl border border-white/10">
        <h4 className="heading-sm text-white mb-3 flex items-center gap-2">
          <svg className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Import Data
        </h4>
        <p className="text-muted text-sm mb-4">
          Import player registrations, batting stats, or bowling stats from CSV/Excel files.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ImportButton
            label="Player Registrations"
            description="CSV/Excel with name, role, base price, photo"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFileChange(e, "registration")}
            icon="👥"
          />
          <ImportButton
            label="Batting Statistics"
            description="Historical batting records (Mat, Runs, Avg, SR, etc.)"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFileChange(e, "batting")}
            icon="🏏"
          />
          <ImportButton
            label="Bowling Statistics"
            description="Historical bowling records (Overs, Wickets, Econ, etc.)"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFileChange(e, "bowling")}
            icon="🎯"
          />
        </div>
      </div>

      {/* Export & Reset */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onExport}
          disabled={teams.every((t) => t.players.length === 0)}
          className="btn btn-secondary flex-1 min-w-[180px]"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export Results (Excel)
        </button>

        <button
          onClick={onReset}
          className="btn btn-danger flex-1 min-w-[180px]"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset Auction
        </button>
      </div>

      {/* Import Preview Modal */}
      {showImportModal && importPreview && (
        <div className="modal-overlay" onClick={() => setShowImportModal(null)}>
          <div className="modal max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="modal-title">
                {showImportModal === "registration" && "Import Player Registrations"}
                {showImportModal === "batting" && "Import Batting Statistics"}
                {showImportModal === "bowling" && "Import Bowling Statistics"}
              </h4>
              <button
                onClick={() => setShowImportModal(null)}
                className="btn btn-ghost btn-sm p-1"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-4">
              <p className="text-secondary text-sm">
                File: <span className="font-mono text-white">{importFile?.name}</span> —{" "}
                <span className="font-mono">{importPreview.totalRows}</span> rows
              </p>
              <p className="text-muted text-xs mt-1">
                Preview shows first {importPreview.preview.length} rows
              </p>
            </div>

            {importError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {importError}
              </div>
            )}

            <div className="max-h-60 overflow-y-auto mb-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-gold text-xs uppercase tracking-wider">
                    {showImportModal === "registration" && (
                      <>
                        <th className="pb-2 px-2">Row</th>
                        <th className="pb-2 px-2">Name</th>
                        <th className="pb-2 px-2">Role</th>
                        <th className="pb-2 px-2">Base Price</th>
                        <th className="pb-2 px-2">Photo</th>
                        <th className="pb-2 px-2">Status</th>
                      </>
                    )}
                    {showImportModal === "batting" && (
                      <>
                        <th className="pb-2 px-2">Row</th>
                        <th className="pb-2 px-2">Player Name</th>
                        <th className="pb-2 px-2">Team</th>
                        <th className="pb-2 px-2">Runs</th>
                        <th className="pb-2 px-2">Status</th>
                      </>
                    )}
                    {showImportModal === "bowling" && (
                      <>
                        <th className="pb-2 px-2">Row</th>
                        <th className="pb-2 px-2">Player Name</th>
                        <th className="pb-2 px-2">Team</th>
                        <th className="pb-2 px-2">Wickets</th>
                        <th className="pb-2 px-2">Status</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {importPreview.preview.map((row: any) => (
                    <tr key={row.rowIndex} className="border-b border-white/5">
                      <td className="py-2 px-2 text-muted font-mono">{row.rowIndex}</td>
                      {showImportModal === "registration" && (
                        <>
                          <td className="py-2 px-2 text-white">{row.name}</td>
                          <td className="py-2 px-2 text-secondary">{row.role}</td>
                          <td className="py-2 px-2 text-gold-light font-mono">₹{row.basePrice}</td>
                          <td className="py-2 px-2 text-secondary text-xs">{row.photoFile || "—"}</td>
                          <td className="py-2 px-2">
                            <span className={`badge ${row.valid ? "badge-available" : "badge-unsold"} text-xs`}>
                              {row.valid ? "Valid" : "Missing name"}
                            </span>
                          </td>
                        </>
                      )}
                      {showImportModal === "batting" && (
                        <>
                          <td className="py-2 px-2 text-white">{row.playerName}</td>
                          <td className="py-2 px-2 text-secondary">{row.teamName}</td>
                          <td className="py-2 px-2 text-gold-light font-mono">{row.runs}</td>
                          <td className="py-2 px-2">
                            <span className={`badge ${row.valid ? "badge-available" : "badge-unsold"} text-xs`}>
                              {row.valid ? "Valid" : "Missing name"}
                            </span>
                          </td>
                        </>
                      )}
                      {showImportModal === "bowling" && (
                        <>
                          <td className="py-2 px-2 text-white">{row.playerName}</td>
                          <td className="py-2 px-2 text-secondary">{row.teamName}</td>
                          <td className="py-2 px-2 text-gold-light font-mono">{row.wickets}</td>
                          <td className="py-2 px-2">
                            <span className={`badge ${row.valid ? "badge-available" : "badge-unsold"} text-xs`}>
                              {row.valid ? "Valid" : "Missing name"}
                            </span>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowImportModal(null)}
                className="btn btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={confirmImport}
                disabled={importLoading}
                className="btn btn-primary"
              >
                {importLoading ? "Importing..." : "Confirm Import"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ImportButton({
  label,
  description,
  accept,
  onChange,
  icon,
}: {
  label: string;
  description: string;
  accept: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon: string;
}) {
  return (
    <label className="relative flex flex-col items-center p-4 bg-bg-card border border-white/10 rounded-xl cursor-pointer hover:border-electric-blue/50 transition-colors">
      <input type="file" accept={accept} onChange={onChange} className="sr-only" />
      <span className="text-3xl mb-2">{icon}</span>
      <span className="font-semibold text-white text-center">{label}</span>
      <span className="text-muted text-xs text-center mt-1">{description}</span>
    </label>
  );
}