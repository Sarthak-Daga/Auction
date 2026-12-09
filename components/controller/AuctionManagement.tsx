
"use client";

import { useState } from "react";
import { AuctionPlayer, AuctionTeam } from "@/lib/types";

interface AuctionManagementProps {
  players: AuctionPlayer[];
  teams: AuctionTeam[];
  onExport: () => void;
  onReset: () => void;
  onImportRegistration: (file: File) => Promise<void>;
  className?: string;
}

export function AuctionManagement({
  players,
  teams,
  onExport,
  onReset,
  onImportRegistration,
  className = "",
}: AuctionManagementProps) {
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any>(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImportFile(file);
    setShowImportModal(true);
    setImportError(null);
    setImportLoading(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = await import("xlsx");
      const parsedWorkbook = workbook.read(buffer);
      const sheet =
        parsedWorkbook.Sheets[parsedWorkbook.SheetNames[0]];

      const data = workbook.utils.sheet_to_json(sheet);

      const preview = data.slice(0, 10).map((row: any, idx: number) => ({
        rowIndex: idx + 1,
        name: row.name || row.Name || row["Player Name"] || "",
        role: row.role || row.Role || "",
        basePrice:
          row.basePrice || row.BasePrice || row["Base Price"] || 2000,
        photoFile: row.photoFile || row.PhotoFile || row.photo_path || "",
        phone: row.phone || row.PhoneNumber || row.phone_number || "",
        valid: !!(row.name || row.Name || row["Player Name"]),
      }));

      setImportPreview({
        totalRows: data.length,
        preview,
      });
    } catch {
      setImportError(
        "Failed to read file. Please ensure it's a valid Excel file."
      );
    } finally {
      setImportLoading(false);
    }
  };

  const confirmImport = async () => {
    if (!importFile) return;

    setImportLoading(true);
    setImportError(null);

    try {
      await onImportRegistration(importFile);

      setShowImportModal(false);
      setImportFile(null);
      setImportPreview(null);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Import failed"
      );
    } finally {
      setImportLoading(false);
    }
  };

  return (
    <div className={`card panel ${className}`}>
      <h3 className="heading-sm text-gold mb-4">
        Auction Management
      </h3>

      {/* Import Registration */}
      <div className="mb-6 p-4 bg-black/20 rounded-xl border border-white/10">
        <h4 className="heading-sm text-white mb-3 flex items-center gap-2">
          <svg
            className="w-5 h-5 text-gold"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Import Data
        </h4>

        <p className="text-muted text-sm mb-4">
          Import player registrations from CSV or Excel files.
          Batting and bowling statistics are loaded automatically
          from the historical databases.
        </p>

        <label className="relative flex flex-col items-center p-4 bg-bg-card border border-white/10 rounded-xl cursor-pointer hover:border-electric-blue/50 transition-colors">
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="sr-only"
          />
          <span className="text-3xl mb-2">👥</span>
          <span className="font-semibold text-white text-center">
            Player Registrations
          </span>
          <span className="text-muted text-xs text-center mt-1">
            CSV/Excel with name, role, base price, photo
          </span>
        </label>
      </div>

      {/* Export & Reset */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onExport}
          disabled={teams.every((t) => t.players.length === 0)}
          className="btn btn-secondary flex-1 min-w-[180px]"
        >
          Export Results (Excel)
        </button>

        <button
          onClick={onReset}
          className="btn btn-danger flex-1 min-w-[180px]"
        >
          Reset Auction
        </button>
      </div>

      {/* Registration Preview Modal */}
      {showImportModal && importPreview && (
        <div
          className="modal-overlay"
          onClick={() => setShowImportModal(false)}
        >
          <div
            className="modal max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="modal-title">
                Import Player Registrations
              </h4>

              <button
                onClick={() => setShowImportModal(false)}
                className="btn btn-ghost btn-sm p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mb-4">
              <p className="text-secondary text-sm">
                File:{" "}
                <span className="font-mono text-white">
                  {importFile?.name}
                </span>{" "}
                —{" "}
                <span className="font-mono">
                  {importPreview.totalRows}
                </span>{" "}
                rows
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
                    <th className="pb-2 px-2">Row</th>
                    <th className="pb-2 px-2">Name</th>
                    <th className="pb-2 px-2">Role</th>
                    <th className="pb-2 px-2">Base Price</th>
                    <th className="pb-2 px-2">Photo</th>
                    <th className="pb-2 px-2">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {importPreview.preview.map((row: any) => (
                    <tr
                      key={row.rowIndex}
                      className="border-b border-white/5"
                    >
                      <td className="py-2 px-2 text-muted font-mono">
                        {row.rowIndex}
                      </td>
                      <td className="py-2 px-2 text-white">
                        {row.name}
                      </td>
                      <td className="py-2 px-2 text-secondary">
                        {row.role}
                      </td>
                      <td className="py-2 px-2 text-gold-light font-mono">
                        ₹{row.basePrice}
                      </td>
                      <td className="py-2 px-2 text-secondary text-xs">
                        {row.photoFile || "—"}
                      </td>
                      <td className="py-2 px-2">
                        <span
                          className={`badge ${
                            row.valid
                              ? "badge-available"
                              : "badge-unsold"
                          } text-xs`}
                        >
                          {row.valid ? "Valid" : "Missing name"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowImportModal(false)}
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
