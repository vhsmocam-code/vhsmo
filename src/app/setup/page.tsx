import type { Metadata } from "next";
import { CareChapter } from "@/components/setup/CareChapter";
import { ChapterBar } from "@/components/setup/ChapterBar";
import { Offload } from "@/components/setup/Offload";
import { PhonePlayer } from "@/components/setup/PhonePlayer";
import { PhotosChapter } from "@/components/setup/PhotosChapter";
import { PullToRefresh } from "@/components/setup/PullToRefresh";
import { SetupAnchors } from "@/components/setup/SetupAnchors";
import { SetupClosing } from "@/components/setup/SetupClosing";
import { SetupHelp } from "@/components/setup/SetupHelp";
import { SetupHero } from "@/components/setup/SetupHero";
import { ShootChapter } from "@/components/setup/ShootChapter";

const description =
  "Set up your VHSMO camera in minutes: switch it on, turn on the flash, spot the notification light, press the Wi-Fi button, connect the VHSMO app, charge it and get the most from the battery.";

export const metadata: Metadata = {
  title: "Set up your VHSMO",
  description,
  alternates: { canonical: "/setup" },
  openGraph: {
    title: "Set up your VHSMO",
    description,
    url: "/setup",
  },
};

/**
 * The setup guide: hero with the walkthrough video, three chapters (shoot,
 * get your photos, care), then tap-to-open help. Each chapter has its own
 * colour and is built around the real camera. The chapter bar stays in
 * reach the whole way down. Copy and media live in src/lib/setup.ts.
 */
export default function SetupPage() {
  return (
    <div className="relative overflow-x-clip bg-darkroom text-halide">
      <SetupHero />

      <ChapterBar />
      <ShootChapter />
      <PhotosChapter />
      <PhonePlayer />
      <PullToRefresh />
      <Offload />
      <CareChapter />
      <SetupHelp />

      <SetupClosing />
      <SetupAnchors />
    </div>
  );
}
