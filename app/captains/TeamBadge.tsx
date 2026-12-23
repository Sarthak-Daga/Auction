import styles from "./captains.module.css";

// Shows the team logo, or the team's initials until a logo file is added.
export default function TeamBadge({ team, logo }: { team: string; logo: string | null }) {
  if (logo) {
    return <img className={styles.badge} src={logo} alt={`${team} logo`} />;
  }
  const initials = team.split(" ").map((w) => w[0]).join("").slice(0, 3);
  return (
    <span className={styles.badge} role="img" aria-label={team}>
      {initials}
    </span>
  );
}
