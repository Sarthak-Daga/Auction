"use client";

import { useEffect, useState } from "react";
import { Barlow_Condensed } from "next/font/google";
import type { Captain } from "@/lib/server/captains";
import TeamBadge from "./TeamBadge";
import styles from "./captains.module.css";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "800"] });

function StatPanel({ title, rows }: { title: string; rows: [string, string | number][] | null }) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.ribbon}>{title}</h2>
      {rows ? (
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      ) : (
        <p className={styles.empty}>No record in seasons 1–3</p>
      )}
    </section>
  );
}

export default function CaptainDisplay({ captains }: { captains: Captain[] }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [scale, setScale] = useState(0);

  // Check the controller's choice every second.
  useEffect(() => {
    const check = () =>
      fetch("/api/captain-state", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setSlug(d.slug))
        .catch(() => {}); // keep the last captain if the network drops
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, []);

  // The layout is drawn at 1600x900 and scaled to fit, so it never scrolls.
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1600, window.innerHeight / 900));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const c = captains.find((x) => x.slug === slug);
  const bat = c?.batting;
  const bowl = c?.bowling;

  return (
    <main className={`${styles.screen} ${display.className}`}>
      <div className={styles.stage} style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <header className={styles.header}>
          <img src="/logos/m2ain.png" alt="MPL logo" />
          <h1>MPL Captain Profile</h1>
          <p className={styles.ribbon}>{c ? "Seasons 1–3 performance" : "Season 4 Auction"}</p>
        </header>

        {c && (
          <>
            <div className={styles.profile}>
              <StatPanel
                title="Batting"
                rows={bat ? [
                  ["Matches played", bat.mat],
                  ["Total runs", bat.runs],
                  ["Highest score", bat.highest],
                  ["Average", bat.avg],
                  ["Strike rate", bat.sr],
                  ["Fours / sixes", `${bat.fours} / ${bat.sixes}`],
                  ["Fifties", bat.fifties],
                ] : null}
              />
              <div>
                <div className={styles.portrait}>
                  {c.photo ? <img src={c.photo} alt={c.name} /> : <span>Photo coming soon</span>}
                  <TeamBadge team={c.team} logo={c.logo} />
                </div>
                <div className={styles.plate}>
                  <h2>{c.name}</h2>
                  <p>Captain, {c.team}</p>
                </div>
              </div>
              <StatPanel
                title="Bowling"
                rows={bowl ? [
                  ["Matches played", bowl.mat],
                  ["Overs", bowl.overs],
                  ["Wickets", bowl.wickets],
                  ["Most wickets in a match", bowl.best],
                  ["Economy", bowl.econ],
                  ["Average", bowl.avg],
                  ["Maidens", bowl.maidens],
                ] : null}
              />
            </div>

            <h2 className={`${styles.ribbon} ${styles.center}`}>Season by season</h2>
            <div className={styles.seasons}>
              {c.seasons.map((s) => (
                <section key={s.label} className={styles.season}>
                  <h3>{s.label}</h3>
                  {s.batting || s.bowling ? (
                    <dl>
                      <div><dt>Runs</dt><dd>{s.batting?.runs ?? "–"}</dd></div>
                      <div><dt>Highest</dt><dd>{s.batting?.highest ?? "–"}</dd></div>
                      <div><dt>Wickets</dt><dd>{s.bowling?.wickets ?? "–"}</dd></div>
                      <div><dt>Economy</dt><dd>{s.bowling?.econ ?? "–"}</dd></div>
                    </dl>
                  ) : (
                    <p className={styles.empty}>No record</p>
                  )}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
