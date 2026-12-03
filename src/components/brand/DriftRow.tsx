"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** How far the pointer must travel before a press becomes a drag. Below this
 *  it stays a click, so buttons inside the row keep working. */
const DRAG_THRESHOLD = 6;

/**
 * One auto-scrolling row (Shot On's photos, the review wall's notes).
 *
 * The strip is rendered twice and the track is offset by
 * `offset % halfWidth` every frame, so the position is recomputed from a
 * wrapped value instead of being *accumulated* - it can never drift, and a
 * wrap is a no-op because the second half sits exactly where the first was.
 *
 * Give each child its own horizontal padding rather than relying on a flex
 * `gap`, so the distance across the seam matches the distance between any two
 * neighbours at every breakpoint.
 *
 * Speed is px/second, so rows drift at a matched pace no matter how many items
 * they hold. Hover (mouse) and keyboard focus ease the row to a stop; drag
 * flings it. Reduced motion: no ambient drift, dragging still works.
 */
export function DriftRow({
  children,
  direction,
  speed,
  className,
}: {
  children: React.ReactNode;
  direction: "left" | "right";
  /** pixels per second */
  speed: number;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const halfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const half = halfRef.current;
    if (!track || !half) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let halfWidth = half.offsetWidth;
    let offset = 0; // 0..halfWidth, distance travelled within one wrap
    let rate = reducedMotion ? 0 : 1; // current speed multiplier
    let target = reducedMotion ? 0 : 1; // 1 = drifting, 0 = eased to a halt
    let hovered = false;
    let focused = false;
    let last = 0;
    let frame = 0;
    let visible = true;
    let velocity = 0; // px/s carried over from a drag fling, decays to 0
    // Drag state (see the pointer handlers below).
    let pressed = false;
    let dragging = false;
    let suppressClick = false;
    let downX = 0;
    let dragLastX = 0;
    let dragLastT = 0;
    let flingVel = 0;

    const retarget = () => {
      target = reducedMotion || hovered || focused ? 0 : 1;
      if (target === 1 && visible) start();
    };

    // Velocity can run backwards, so wrap into [0, halfWidth) from either side.
    const wrap = (v: number) => ((v % halfWidth) + halfWidth) % halfWidth;

    const draw = () => {
      // `direction` only decides which way the wrapped offset is applied; the
      // maths stays identical, so both directions share the wrap guarantees.
      const x = direction === "left" ? -offset : offset - halfWidth;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Clamp dt so a backgrounded tab, a long task or a paint stall resumes
      // from where it left off instead of teleporting a full second forward.
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      // Frame-rate independent ease toward the target speed (~0.25s to settle).
      rate += (target - rate) * (1 - Math.exp(-dt / 0.09));

      if (halfWidth > 0) {
        offset = wrap(offset + (speed * rate + velocity) * dt);
        // Exponential decay lets a fling glide back into the ambient drift.
        velocity *= Math.exp(-dt / 0.6);
        if (Math.abs(velocity) < 2) velocity = 0;
        draw();
      }
      if (rate < 0.001 && target === 0 && velocity === 0 && !pressed) {
        // Fully stopped: stop burning frames until something moves it again.
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    function start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Re-measure when images finish loading or the viewport changes. Keep the
    // offset inside the new half so the track never snaps.
    const ro = new ResizeObserver(() => {
      halfWidth = half.offsetWidth;
      if (halfWidth > 0) offset %= halfWidth;
      draw();
    });
    ro.observe(half);

    // Only animate while the row is on screen.
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? false;
        if (visible) start();
        else stop();
      },
      { rootMargin: "200px" },
    );
    io.observe(track);

    // Bubbling pointerover/pointerout (not enter/leave) so the handlers still
    // fire over a child; `relatedTarget` filters crossings inside the track.
    // Mouse only - the compatibility events a tap synthesises would otherwise
    // freeze the row with no mouseout to ever unfreeze it.
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      retarget();
    };
    const onOut = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (track.contains(e.relatedTarget as Node | null)) return;
      hovered = false;
      retarget();
    };
    // Keyboard: a focused card shouldn't slide away from under the focus ring.
    const onFocusIn = () => {
      focused = true;
      retarget();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (track.contains(e.relatedTarget as Node | null)) return;
      focused = false;
      retarget();
    };

    // Drag to browse. A press only becomes a drag past DRAG_THRESHOLD; until
    // then nothing is captured, so a plain tap still clicks whatever is under
    // it. Once it is a drag, the pointer is captured, the offset follows it
    // 1:1, and the click that ends the gesture is swallowed. On release the
    // fling velocity (an EMA, so a pause before letting go means no fling) is
    // handed to the tick loop. `touch-pan-y` leaves vertical page scrolling to
    // the browser, which reports it as a pointercancel.
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pressed = true;
      dragging = false;
      downX = dragLastX = e.clientX;
      dragLastT = e.timeStamp;
      flingVel = 0;
      // A press catches a gliding fling, as on Shot On.
      velocity = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!pressed || halfWidth === 0) return;
      if (!dragging) {
        if (Math.abs(e.clientX - downX) < DRAG_THRESHOLD) return;
        dragging = true;
        try {
          track.setPointerCapture(e.pointerId);
        } catch {
          // Pointer already gone (or synthetic) - the drag still works, the
          // capture only keeps fast drags from escaping the track.
        }
        if (visible) start();
      }
      const dx = e.clientX - dragLastX;
      const dtMove = (e.timeStamp - dragLastT) / 1000;
      dragLastX = e.clientX;
      dragLastT = e.timeStamp;
      // Screen-space dx maps onto the offset with the row's own direction, so
      // the items always follow the pointer.
      const delta = direction === "left" ? -dx : dx;
      offset = wrap(offset + delta);
      draw();
      if (dtMove > 0) flingVel = flingVel * 0.8 + (delta / dtMove) * 0.2;
    };
    const endDrag = () => {
      if (!pressed) return;
      pressed = false;
      if (!dragging) return;
      dragging = false;
      suppressClick = true;
      velocity = flingVel;
      flingVel = 0;
      if (visible) start();
    };
    // Capture phase, so the child never sees the click that ended a drag.
    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    // A drag that ends without a click (e.g. released outside) must not leave
    // the next real click suppressed.
    const clearSuppress = () => {
      if (suppressClick) setTimeout(() => (suppressClick = false), 0);
    };

    track.addEventListener("pointerover", onOver);
    track.addEventListener("pointerout", onOut);
    track.addEventListener("focusin", onFocusIn);
    track.addEventListener("focusout", onFocusOut);
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", onClickCapture, true);
    window.addEventListener("pointerup", clearSuppress);

    draw();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      track.removeEventListener("pointerover", onOver);
      track.removeEventListener("pointerout", onOut);
      track.removeEventListener("focusin", onFocusIn);
      track.removeEventListener("focusout", onFocusOut);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", endDrag);
      track.removeEventListener("pointercancel", endDrag);
      track.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("pointerup", clearSuppress);
    };
  }, [direction, speed]);

  return (
    <div
      ref={trackRef}
      className={cn(
        "flex w-max cursor-grab touch-pan-y select-none will-change-transform active:cursor-grabbing",
        className,
      )}
    >
      <div ref={halfRef} className="flex shrink-0 items-stretch">
        {children}
      </div>
      {/* The seamless-loop copy: invisible to assistive tech and unfocusable. */}
      <div aria-hidden inert className="flex shrink-0 items-stretch">
        {children}
      </div>
    </div>
  );
}
