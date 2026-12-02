import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import styles from "./PublicInfo.module.css";

const NEWS = [
  "Progress keeps a full year, and a day opens into the habits behind it.",
  "The sidebar stays put while Progress scrolls.",
  "Settings grew a few little joys.",
];

export default function PublicInfo({ kind }: { kind: "news" | "about" }) {
  const title = kind === "news" ? "What's new" : "About heytick";
  return (
    <div className={styles.page}>
      <SiteNav />
      <main className={styles.main}>
        <article className={styles.window}>
          <div className={styles.titlebar}>
            <div className={styles.lights}>
              <span className={`${styles.light} ${styles.red}`} />
              <span className={`${styles.light} ${styles.yellow}`} />
              <span className={`${styles.light} ${styles.green}`} />
              <span className={styles.windowName}>{kind === "news" ? "whats-new.txt" : "about.txt"}</span>
            </div>
          </div>
          <div className={styles.body}>
            <h1 className={styles.title}>{title}</h1>
            {kind === "news" ? (
              <ul className={styles.list}>
                {NEWS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.lead}>
                A small place to keep habits, tasks, and the days you showed up. Made for humans, not machines.
              </p>
            )}
            <nav className={styles.jumps} aria-label="More">
              <Link href="/">Home</Link>
              <Link href={kind === "news" ? "/about" : "/whats-new"}>{kind === "news" ? "About heytick" : "What's new"}</Link>
              <Link href="/login">Sign in</Link>
            </nav>
          </div>
        </article>
      </main>
    </div>
  );
}
