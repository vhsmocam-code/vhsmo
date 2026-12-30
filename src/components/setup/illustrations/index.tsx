import type { ComponentType } from "react";
import type { IllustrationId } from "@/lib/setup";
import { ResetButton } from "./ResetButton";
import { UsbPortPhoto } from "./UsbPortPhoto";

type Scene = ComponentType<{ label: string; paused?: boolean }>;

/**
 * Drawn stand-ins for the help answers' media slots (see src/lib/setup.ts).
 * Only list what the page shows: everything here ships to the browser.
 */
export const illustrations: Record<IllustrationId, Scene> = {
  "usb-transfer": UsbPortPhoto,
  "reset-button": ResetButton,
};
