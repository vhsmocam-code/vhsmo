/**
 * Browser-only helpers for the review form's uploads.
 *  - photos are redrawn to a JPEG no wider than MAX_EDGE: far smaller to upload,
 *    and re-encoding drops EXIF (including GPS) before it leaves the device;
 *  - a video gets a preview frame (the wall shows it until playback starts).
 */

const MAX_EDGE = 1600;
const POSTER_EDGE = 720;

export type PreparedImage = { blob: Blob; w: number; h: number };

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/jpeg", quality),
  );
}

function draw(source: CanvasImageSource, sw: number, sh: number, maxEdge: number, quality: number): Promise<PreparedImage> {
  const scale = Math.min(1, maxEdge / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("no canvas"));
  ctx.fillStyle = "#fff"; // PNGs with transparency
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  return toJpeg(canvas, quality).then((blob) => ({ blob, w, h }));
}

export function prepareImage(file: File): Promise<PreparedImage> {
  const url = URL.createObjectURL(file);
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("unreadable image"));
    img.src = url;
  })
    .then((img) => draw(img, img.naturalWidth, img.naturalHeight, MAX_EDGE, 0.86))
    .finally(() => URL.revokeObjectURL(url));
}

export function captureVideoPoster(file: File): Promise<PreparedImage & { videoW: number; videoH: number }> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";

  const work = new Promise<PreparedImage & { videoW: number; videoH: number }>((resolve, reject) => {
    video.onerror = () => reject(new Error("unreadable video"));
    video.onloadeddata = () => {
      // A hair in, so we don't grab a black first frame.
      video.currentTime = Math.min(0.2, (video.duration || 1) / 2);
    };
    video.onseeked = () => {
      const { videoWidth: videoW, videoHeight: videoH } = video;
      if (!videoW || !videoH) return reject(new Error("no video size"));
      draw(video, videoW, videoH, POSTER_EDGE, 0.82).then((p) => resolve({ ...p, videoW, videoH }), reject);
    };
    video.src = url;
  });

  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("video timeout")), 12000));
  return Promise.race([work, timeout]).finally(() => URL.revokeObjectURL(url));
}

/** POST a blob to an S3 presigned-POST slot. */
export async function uploadToSlot(slot: { url: string; fields: Record<string, string> }, blob: Blob): Promise<void> {
  const form = new FormData();
  Object.entries(slot.fields).forEach(([k, v]) => form.append(k, v));
  form.append("file", blob); // S3 requires the file to be the last field
  const res = await fetch(slot.url, { method: "POST", body: form });
  if (!res.ok) throw new Error(`upload failed (${res.status})`);
}
