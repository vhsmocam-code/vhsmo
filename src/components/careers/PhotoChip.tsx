import Image from "next/image";
import styles from "./careers.module.css";

/** A photo set inside a headline, sized by the type around it. */
export function PhotoChip({
  src,
  rotate = -3,
  delay = 0,
  position = "center",
}: {
  src: string;
  rotate?: number;
  /** Seconds before it opens. */
  delay?: number;
  position?: string;
}) {
  return (
    <span
      aria-hidden
      className={styles.chip}
      style={{ transform: `rotate(${rotate}deg)`, "--delay": `${delay}s` } as React.CSSProperties}
    >
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="(min-width: 640px) 260px, 100px"
        className="object-cover"
        style={{ objectPosition: position }}
      />
    </span>
  );
}
