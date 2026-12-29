# /setup media

Copy and content for the page live in `src/lib/setup.ts`.

**Real camera photos** (`marked/`): cutouts of the baby pink camera that the
handwriting and moving parts sit on. `back.webp` (960x720, see-through
viewfinder, empty slider slot), `knob.webp`, `shutter.webp`, `side.webp`
(884x760, used by the hero), `side-plain.webp` (same photo with both side
openings cleaned out; `ChargingCamera` draws them upright). Every arrow is placed in the photo's own units, so if a cutout is
replaced, re-measure `MarkedCamera`, `ChargingCamera`, `PullToRefresh` and the
Wi-Fi button in `PhotosChapter`.

**App screens and clips** (`step-05/`): stills 900x1958, clips 480x1044,
recorded in the iOS simulator with a mock camera. Listed by path in
`src/lib/setup.ts`. The timings in `PullToRefresh.tsx`, `Offload.tsx` and the `from`/`to` of
the notes follow the clips; re-check them if a clip is replaced.

The hero uses `video-thumbnail.webp` and the YouTube id in `setupVideo`.

**Help answers** still use drawings. Drop a real file at the path below and it
replaces the drawing automatically, no code change. If several formats exist,
the first of `mp4, webm, gif, webp, jpg, png` wins.

| Slot (file name without extension) | Shows | Ratio |
|---|---|---|
| `good-to-know/reset` | Reset button under the cover | 4:3 |
| `good-to-know/usb` | USB-C cable to a computer | 4:3 |

Clips next to a still frame: for a video slot add `<slot>-poster.jpg`
(e.g. `good-to-know/usb-poster.jpg`) so something shows before it loads.

## Format guidance

- **Prefer MP4/WebM over GIF.** Same look at roughly a tenth of the size. They loop silently, only play while on screen, and stay paused for visitors who prefer reduced motion. GIFs are supported but are not optimised by Next.js, so keep them under ~2 MB.
- Shoot to the ratio above so nothing is cropped. 
- Targets: images ≤ 300 KB (WebP), loops ≤ 1.5 MB, 720–1080px on the long edge, 12–15 fps is plenty.

```bash
# GIF → MP4 + WebM
ffmpeg -i in.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" good-to-know/usb.mp4
ffmpeg -i in.gif -c:v libvpx-vp9 -b:v 0 -crf 34 good-to-know/usb.webm
# Clip → looping MP4, no audio, 1080 wide
ffmpeg -i in.mov -an -vf "scale=1080:-2,fps=24" -c:v libx264 -crf 24 -movflags +faststart good-to-know/usb.mp4
# Photo → WebP
cwebp -q 82 -resize 1600 0 in.jpg -o good-to-know/usb.webp
```
