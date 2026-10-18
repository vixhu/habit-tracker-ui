import styles from "./AnimatedGround.module.css";

export default function AnimatedGround() {
  return (
    <div className={styles.ground} aria-hidden="true">
      <span className={styles.glow} />
      <span className={styles.dots} />
    </div>
  );
}
