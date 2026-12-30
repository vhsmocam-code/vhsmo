import s from "./setup.module.css";

/** The Wi-Fi button's light, on. Drawn in back.webp's own pixels (960 x 720). `bold` keeps it visible when the camera is small. */
export function WifiLight({ bold = 1 }: { bold?: number }) {
  return (
    <g className={s.lit} fill="none" stroke="#fff" strokeLinecap="round">
      <circle cx="739.3" cy="381.6" r="43.5" strokeWidth={5.5 * bold} />
      <path d="M715 376 C 726 361, 753 361, 764 376" strokeWidth={6 * bold} />
      <path d="M725 386 C 732 378, 747 378, 754 386" strokeWidth={5.5 * bold} />
      <circle cx="738.4" cy="397.6" r={4.6 * bold} fill="#fff" stroke="none" />
    </g>
  );
}
