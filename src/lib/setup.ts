/**
 * Content for the /setup guide. Everything on the page comes from here:
 * copy, media slots and their shapes. To swap in a real photo, GIF or video,
 * drop the file at the slot's path under public/setup/ (see the README
 * there) - no code change needed.
 */

/** Factory Wi-Fi the camera broadcasts as its own hotspot. */
export const CAMERA_WIFI = {
  network: "vhsmo",
  password: "vhsmo123",
} as const;

/**
 * A media slot. `slot` is a path under public/setup/ WITHOUT an extension;
 * the resolver (src/lib/setup-media.ts) picks the first file that exists
 * among mp4, webm, gif, webp, jpg, png. `ratio` is fixed so nothing shifts
 * while media loads.
 */
/** Drawn, animated stand-ins (src/components/setup/illustrations). */
export type IllustrationId = "usb-transfer" | "reset-button";

export type MediaSlotConfig = {
  slot: string;
  /** Shown when the slot has no real file yet. */
  illustration?: IllustrationId;
  /** CSS aspect-ratio, e.g. "4 / 5". */
  ratio: string;
  /** contain = never crop hardware details; cover = lifestyle shots. */
  fit: "cover" | "contain";
  alt: string;
  /** Shown on the placeholder so the team knows what to shoot. */
  brief: string;
  /** Existing real image used until the slot has its own file. */
  fallback?: string;
};

export const setupVideo = {
  eyebrow: "Watch",
  title: "Prefer watching? We've got you.",
  body: "The whole setup, start to finish: switch on, shoot, connect and charge.",
  /** https://www.youtube.com/watch?v=6cSZLFauFJo */
  youtubeId: "6cSZLFauFJo",
  /** Our own thumbnail (YouTube has no full-size one for this video). */
  thumbnail: "/setup/video-thumbnail.webp",
  alt: "VHSMO setup walkthrough video",
} as const;

/** The page's three chapters plus help. Ids are the #anchors the chapter bar uses. */
export const chapters = [
  { id: "shoot", number: "1", tab: "Shoot", title: "Switch on and shoot.", line: "On, ready, click. That's all it takes." },
  { id: "photos-app", number: "2", tab: "Get photos", title: "Your photos, right on your phone.", line: "Connect to the VHSMO app and bring your shots across." },
  { id: "care", number: "3", tab: "Care", title: "Power up. Get back out there.", line: "Charging, battery life and good habits." },
  { id: "help", number: "?", tab: "Help", title: "Any questions?", line: "Quick fixes, and a real team behind them." },
] as const;

export type ShootStep = {
  id: string;
  /** Which little scene the camera acts out (marked.module.css). */
  scene: "on" | "flash" | "wait" | "click" | "saving";
  /** One word for the tab on phones. */
  short: string;
  title: string;
  body: string;
};

/** Chapter 1. Card order is the order people do it in. */
export const shootSteps: ShootStep[] = [
  {
    id: "step-1",
    scene: "on",
    short: "On",
    title: "Switch it on.",
    body: "Pull the slider from OFF to ON to power up your VHSMO.",
  },
  {
    id: "step-flash",
    scene: "flash",
    short: "Flash",
    title: "Want flash?",
    body: "Push the switch up one more step, to Flash. Skip this if you don't need it.",
  },
  {
    id: "step-2",
    scene: "wait",
    short: "Wait",
    title: "Wait for the light to go out.",
    // Confirmed by the team: red while starting, then no light means ready.
    body: "It glows red for a few seconds and you'll hear a startup sound. No light means it's ready.",
  },
  {
    id: "step-3",
    scene: "click",
    short: "Click",
    title: "Press the shutter.",
    body: "Point at whatever you'd like to capture and click. Your photo saves to the memory card automatically.",
  },
  {
    id: "step-saving",
    scene: "saving",
    short: "Saving",
    title: "Let the light go off.",
    // Confirmed by the team: red for about a second after each photo.
    body: "The red light stays on for about a second while your photo is processing. That's normal. You can't take another photo while it's on. Once it's off, click again.",
  },
];

/** Chapter 2, before the phone player. */
export const connect = {
  /** The first connection triggers a compulsory firmware update. */
  firmware: {
    tag: "read this first",
    title: "Your first update is required.",
    body: "The first time you connect, the app asks you to install a firmware update. It includes important fixes, so it's compulsory. Future updates arrive the same way.",
    points: [
      "Charge first: updates need at least 3% battery.",
      "Keep your camera on and connected the whole time.",
      "Follow the instructions in the app.",
    ],
    link: "See the update",
  },
  app: {
    title: "Get the VHSMO app.",
    body: "It's how your photos get from the camera to your phone.",
  },
  wifi: {
    title: "Press the Wi-Fi button.",
    body: "It lights up white when Wi-Fi is on. Then open the app and join your camera when it asks.",
  },
};

/**
 * Handwriting beside the phone with an arrow to the button that matters.
 * Coordinates are in the app screen's own 480 x 1044 units (outside that =
 * beside the phone). On clips, `from`/`to` are the seconds it applies to.
 */
export type PhoneNote = { lines: string[]; x: number; y: number; r?: number; arrow: string; from?: number; to?: number };
type PlayerBase = {
  id: string;
  title: string;
  caption: string;
  /** Small label beside the title. */
  tag?: string;
  /** Something people must not miss, shown in yellow. */
  warning?: string;
  alt: string;
  notes: PhoneNote[];
};
/** One step of the phone player: a real app screenshot, or a clip recorded in the app. */
export type PlayerStep = PlayerBase &
  (
    | { kind: "still"; src: string }
    | { kind: "clip"; poster: string; sources: { src: string; type: string }[] }
  );

const refreshClip = [
  { src: "/setup/step-05/refresh-flow.webm", type: "video/webm" },
  { src: "/setup/step-05/refresh-flow.mp4", type: "video/mp4" },
];

/** The pull-to-refresh moment, right after the walkthrough. */
export const pullToRefresh = {
  steps: ["Press the shutter.", "Pull down on Live Gallery.", "There it is."],
  note: "Photos you take using Remote Capture in the app show up by themselves. No pulling needed.",
  alt: "Live Gallery is pulled down, and a new group photo appears at the top",
  poster: "/setup/step-05/refresh-1-gallery.webp",
  sources: refreshClip,
};

const offloadClip = [
  { src: "/setup/step-05/offload-flow.webm", type: "video/webm" },
  { src: "/setup/step-05/offload-flow.mp4", type: "video/mp4" },
];

/** Offload, explained the same way as pull to refresh. */
export const offload = {
  steps: ["Tap Offload media.", "Tap Start.", "Keep the camera on.", "They're on your phone."],
  warning: "Saved photos are deleted from the camera.",
  note: "Offload moves everything to your phone in one go and frees up space for more. You'll find it all in Your rolls.",
  alt: "Offload media is tapped, then Start. The app counts 16 photos in, and they appear in Your rolls",
  poster: "/setup/step-05/offload-1-button.webp",
  sources: offloadClip,
  photos: ["/vhsmoclicks/new-08.jpg", "/vhsmoclicks/new-13.jpg", "/vhsmoclicks/new-14.jpg", "/vhsmoclicks/new-05.jpg"],
};

/**
 * The phone player. Screens and clips are iOS simulator captures with demo
 * photos and a mock camera. Arrows are measured from those screens; re-measure if they
 * change.
 */
export const player = {
  steps: [
    {
      id: "connect",
      kind: "still",
      title: "Connect",
      caption: "You're in when Home says Connected and shows your camera's battery level.",
      src: "/setup/step-05/tour-home.webp",
      alt: "The VHSMO app's Home screen: the pink camera, Connected with 86% battery, and an Offload media button",
      notes: [{ lines: ["all", "set!"], x: -156, y: 590, r: -5, arrow: "M-104 536 C -98 492, -50 466, 6 466 M-20 442 L 8 466 L -18 490" }],
    },
    {
      id: "update",
      kind: "clip",
      title: "Update",
      tag: "First time only",
      caption: "Tap Update firmware, wait about 30 seconds, then tap Done.",
      warning: "Keep the camera on until it finishes.",
      alt: "The VHSMO app's required firmware update: tap Update firmware, wait about 30 seconds, then tap Done",
      notes: [
        { lines: ["tap", "this"], x: -160, y: 790, r: -5, arrow: "M-104 858 C -96 922, -44 966, 30 958 M2 932 L 32 957 L 5 984", from: 0, to: 1 },
        { lines: ["keep", "it on!"], x: -168, y: 790, r: -5, arrow: "M-104 858 C -96 926, -44 986, 26 982 M-2 956 L 28 981 L 1 1008", from: 1.3, to: 4.9 },
        { lines: ["tap", "done"], x: -160, y: 790, r: -5, arrow: "M-104 858 C -96 922, -44 966, 30 958 M2 932 L 32 957 L 5 984", from: 5.5, to: 99 },
      ],
      poster: "/setup/step-05/update-1-prompt.webp",
      sources: [
        { src: "/setup/step-05/update-flow.webm", type: "video/webm" },
        { src: "/setup/step-05/update-flow.mp4", type: "video/mp4" },
      ],
    },
    {
      id: "live",
      kind: "still",
      title: "Live Gallery",
      caption: "View your shots live and use Remote Capture to trigger your VHSMO's shutter directly from your phone. Perfect for group photos and self-portraits.",
      src: "/setup/step-05/tour-live.webp",
      alt: "The VHSMO app's Live Gallery showing photos from the connected camera in a film strip",
      notes: [
        { lines: ["your", "shots"], x: 512, y: 372, r: 4, arrow: "M574 434 C 566 480, 524 500, 470 486 M498 466 L 468 485 L 492 512" },
        { lines: ["snap", "from", "here"], x: -160, y: 664, r: -5, arrow: "M-106 772 C -88 846, 40 896, 178 874 M152 850 L 181 873 L 154 898" },
      ],
    },
    {
      id: "rolls",
      kind: "still",
      title: "Your rolls",
      caption: "Every offload is saved on your phone as a roll, sorted by day, with your favourites on top.",
      src: "/setup/step-05/tour-rolls.webp",
      alt: "The VHSMO app's Your rolls screen with favourites and offloaded rolls sorted by day",
      notes: [{ lines: ["one", "roll"], x: 516, y: 420, r: 4, arrow: "M566 484 C 564 530, 526 560, 468 560 M494 534 L 465 560 L 496 584" }],
    },
    {
      id: "favs",
      kind: "still",
      title: "Favourites",
      caption: "All your favourite shots, together in one roll. Switch between film strip and grid views to browse your memories.",
      src: "/setup/step-05/tour-favs.webp",
      alt: "The Favourites roll in the VHSMO app, shown as a film strip of photos",
      notes: [{ lines: ["swap", "view"], x: 512, y: 236, r: 4, arrow: "M566 182 C 562 130, 524 100, 474 98 M502 74 L 471 98 L 500 122" }],
    },
  ] as PlayerStep[],
};

/** Chapter 3: charging. */
export const charging = {
  id: "step-6",
  title: "Charge it up.",
  body: "Plug a USB-C cable into the port on the side of your VHSMO. The small light above it tells you the rest.",
  states: [
    { id: "red" as const, dot: "bg-[#ff3b30]", label: "Red", meaning: "Charging" },
    { id: "green" as const, dot: "bg-[#34c759]", label: "Green", meaning: "Fully charged" },
  ],
  facts: [
    { value: "8 hrs", label: "at most, to a full charge" },
    { value: "1,000+", label: "photos on one full charge" },
  ],
};

/** Chapter 3: tips. */
export const tips = {
  id: "step-7",
  title: "A few little things to remember.",
  items: [
    {
      title: "Save your battery.",
      photo: "/vhsmoclicks/new-12.jpg",
      body: "Turn the Wi-Fi button OFF whenever you aren't using the app. It can significantly improve your battery life.",
    },
    {
      title: "Charge before heading out.",
      photo: "/vhsmoclicks/new-09.jpg",
      body: "Make sure your VHSMO is charged before taking it along for the day.",
    },
    {
      title: "Offload your photos.",
      photo: "/vhsmoclicks/new-03.jpg",
      body: "Connect through the VHSMO app regularly to view and transfer your captured photos.",
    },
    {
      title: "Stay in the moment.",
      photo: "/vhsmoclicks/new-04.jpg",
      body: "Don't check every picture right after taking it. Enjoy the people around you and let the memories happen.",
    },
  ],
};

export type HelpItem = { id: string; question: string; answer: string; media?: MediaSlotConfig };

/** Help: tap-to-open answers. Ids are linkable, e.g. /setup#reset. */
export const helpItems: HelpItem[] = [
  {
    id: "reset",
    question: "My camera is stuck. How do I reset it?",
    // Matches the real underside: a small cover marked with a memory-card
    // icon, an R and a screw. CONFIRM the open layout against hardware.
    answer: "Turn it over and unscrew the small cover on the underside, the one marked with a memory-card icon and an R. Press and hold the reset button (R) for about four seconds, until the indicator lights blink. The camera restarts and you're back to capturing. Be careful: resetting also deletes everything on the SD card.",
    media: {
        slot: "good-to-know/reset",
        illustration: "reset-button",
        ratio: "4 / 3",
        fit: "cover",
        alt: "The VHSMO turning onto its underside, the cover marked with a memory-card icon, an R and a screw coming off to show the card and the reset button",
        brief: "Photo or GIF: underside cover open, reset button pressed",
      } satisfies MediaSlotConfig,
  },
  {
    id: "wifi-prompt",
    question: "The app didn't ask me to join the camera.",
    answer: `Check the camera's Wi-Fi button is lit. Then open your phone's Wi-Fi settings, look for a network ending in "${CAMERA_WIFI.network}" and join it with the password ${CAMERA_WIFI.password}.`,
  },
  {
    id: "no-internet",
    question: "My phone says the network has no internet.",
    answer: "That's completely normal. VHSMO connects straight to your phone, no internet needed. Stay on the network.",
  },
  {
    id: "update-battery",
    question: "The update won't start.",
    answer: "Updates need at least 3% battery. Charge your camera first, then keep it on and connected until the update finishes.",
  },
  {
    id: "usb",
    question: "Can I use a cable instead of the app?",
    answer: "Yes. Connect your VHSMO to your computer or phone with a USB data cable, open the camera's storage and copy your photos across. When you're done, eject the camera, then unplug the cable.",
    media: {
        slot: "good-to-know/usb",
        illustration: "usb-transfer",
        ratio: "1000 / 760",
        fit: "cover",
        alt: "The side of a VHSMO camera with a USB cable plugged into its port, running to a computer or phone",
        brief: "Photo: USB cable in the port on the side",
      } satisfies MediaSlotConfig,
  },
];
