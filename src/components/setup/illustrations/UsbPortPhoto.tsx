import Image from "next/image";
import c from "../charging.module.css";
import { Ink, Note } from "../Ink";

/**
 * USB transfer, on the same photo of the camera's real side as the charging
 * scene: the cable sits in the port and runs off to a computer or phone.
 * Same 1000 x 760 units as ChargingCamera.
 */
export function UsbPortPhoto({ label }: { label: string }) {
  return (
    <div role="img" aria-label={label} className={`${c.stage} h-full w-full`}>
      <div className={c.photo}>
        <Image src="/setup/marked/port-side.webp" alt="" fill sizes="(min-width: 640px) 14rem, 36vw" />
      </div>
      <svg aria-hidden viewBox="0 0 1000 760" className="absolute inset-0 h-full w-full text-darkroom">
        <path d="M453 540 C 456 640, 440 700, 330 790" fill="none" stroke="#15100e" strokeWidth={30} strokeLinecap="round" />
        <path d="M449 560 C 450 640, 432 698, 326 782" fill="none" stroke="#4a403c" strokeWidth={5} strokeLinecap="round" />
        <rect x={419} y={446} width={69} height={132} rx={32} fill="#15100e" />
        <rect x={424} y={451} width={59} height={122} rx={28} fill="#2f2724" />
        <path d="M434 480 V 544" stroke="#6b5f59" strokeWidth={4} strokeLinecap="round" />
        <Note x={668} y={500} r={-4} size={58}>USB cable</Note>
        <Ink d="M656 478 C 610 448, 550 456, 504 494 M510 462 L 501 497 L 537 494" />
        <Note x={22} y={596} r={-4} size={42}>to computer</Note>
        <Note x={62} y={646} r={-4} size={42}>or phone</Note>
        <Ink d="M150 672 C 170 724, 250 746, 352 728 M322 710 L 355 727 L 328 751" />
      </svg>
    </div>
  );
}
