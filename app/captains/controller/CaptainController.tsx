"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Captain } from "@/lib/server/captains";
import TeamBadge from "../TeamBadge";
import styles from "../captains.module.css";

export default function CaptainController({ captains }: { captains: Captain[] }) {
  const [live, setLive] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/captain-state", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setLive(d.slug))
      .catch(() => setError("Could not reach the server."));
  }, []);

  const show = async (slug: string | null) => {
    try {
      const res = await fetch("/api/captain-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!res.ok) throw new Error();
      setLive(slug);
      setError("");
    } catch {
      setError("The display was not updated. Check the server and try again.");
    }
  };

  return (
    <main className={styles.control}>
      <header>
        <h1>Captain controller</h1>
        <Link href="/captains" target="_blank">Open display screen</Link>
        <button onClick={() => show(null)} disabled={!live}>Clear display</button>
      </header>
      {error && <p role="alert">{error}</p>}
      <ul>
        {captains.map((c) => (
          <li key={c.slug}>
            <button aria-pressed={live === c.slug} onClick={() => show(c.slug)}>
              <TeamBadge team={c.team} logo={c.logo} />
              <span>
                <strong>{c.name}</strong>
                {c.team}
              </span>
              {live === c.slug && <em>On screen</em>}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
