"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { channel } from "@/lib/sync";
import { PlayerReveal } from "@/components/display/PlayerReveal";
import { PlayerStats } from "@/components/display/PlayerStats";
import type { AuctionState } from "@/lib/types";

const money = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function Display() {
  const [state, setState] = useState<AuctionState | null>(null);
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("auction_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(parsed);
        setShowIntro(Boolean(parsed.showIntro && parsed.currentPlayer));
      } catch (error) {
        console.error("Could not restore auction state", error);
      }
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.reset) {
        localStorage.removeItem("auction_state");
        setState(null);
        setShowIntro(false);
        return;
      }
      if (!event.data) return;
      setState(event.data);
      localStorage.setItem("auction_state", JSON.stringify(event.data));
      setShowIntro(Boolean(event.data.showIntro && event.data.currentPlayer));
    };

    channel.addEventListener("message", handleMessage);
    return () => channel.removeEventListener("message", handleMessage);
  }, []);

  const player = state?.currentPlayer;
  const leadingTeam = player
    ? state?.teams?.find((team) =>
        team.players?.some((soldPlayer) => soldPlayer.SNo === player.SNo),
      )?.TeamName
    : undefined;

  if (!player) {
    return (
      <main className="mpl-display-wait">
        <img src="/logos/m2ain.png" alt="MPL Season 4" />
        <p className="mpl-eyebrow">MAHESHWARI PREMIER LEAGUE · SEASON 4</p>
        <h1>PLAYER AUCTION</h1>
        <span className="mpl-live">
          <i /> LIVE AUCTION
        </span>
        <p className="mpl-wait-copy">Waiting for the next player...</p>
      </main>
    );
  }

  return (
    <main className="mpl-display">
      <PlayerReveal
        player={player}
        isVisible={showIntro}
        onComplete={() => setShowIntro(false)}
      />

      <header className="mpl-display-header">
        <div className="mpl-brand">
          <img src="/logos/m2ain.png" alt="MPL logo" />
          <div>
            <span>MAHESHWARI PREMIER LEAGUE</span>
            <strong>
              MPL <b>SEASON 4</b>
            </strong>
          </div>
        </div>
        <div className="mpl-auction-title">PLAYER AUCTION</div>
        <div className="mpl-live">
          <i /> LIVE AUCTION
        </div>
        <img
          className="mpl-header-mark"
          src="/logos/main.png"
          alt="MPL emblem"
        />
      </header>

      <section className="mpl-player-layout">
        <div className="mpl-player-photo-wrap">
          <div className="mpl-player-number">
            PLAYER NO. {String(player.SNo).padStart(3, "0")}
          </div>
          <div className="mpl-player-photo">
            <img
              src={`/players/${player.PhotoFile || "default.png"}`}
              alt={player.Name}
              onError={(event) => {
                event.currentTarget.src = "/players/default.png";
              }}
            />
          </div>
          <div className="mpl-photo-caption">
            <span>SEASON 4</span>
            <strong>{player.Name}</strong>
          </div>
        </div>

        <div className="mpl-player-content">
          <div className="mpl-player-name-row">
            <div>
              <p className="mpl-eyebrow">NOW UP FOR AUCTION</p>
              <h1>{player.Name}</h1>
              <div className="mpl-player-meta">
                <span>{player.Role || "PLAYER"}</span>
                {player.status === "sold" && (
                  <span className="mpl-status-sold">SOLD</span>
                )}
                {player.status === "unsold" && (
                  <span className="mpl-status-unsold">UNSOLD</span>
                )}
              </div>
            </div>
            <div className="mpl-player-number-large">
              #{String(player.SNo).padStart(3, "0")}
            </div>
          </div>

          <PlayerStats
            playerName={player.Name}
            batting={player.historicalStats?.batting}
            bowling={player.historicalStats?.bowling}
          />

          <div className="mpl-auction-values mpl-auction-values-full">
            <div className="mpl-base-price">
              <span>BASE PRICE</span>
              <strong>{money(player.BasePrice)}</strong>
            </div>
            <motion.div
              className="mpl-current-bid"
              key={`${player.SNo}-${state?.currentBid}`}
              initial={{ scale: 0.96, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.22 }}
            >
              <span>CURRENT HIGHEST BID</span>
              <strong>{money(state?.currentBid || player.BasePrice)}</strong>
            </motion.div>
          </div>
        </div>
      </section>
      <footer className="mpl-display-footer">
        <span>MAHESHWARI PREMIER LEAGUE</span>
        <span>SEASON 4 · OFFICIAL PLAYER AUCTION</span>
      </footer>
    </main>
  );
}
