"use client";

import { useEffect } from "react";

type LenisLike = { scrollTo: (t: HTMLElement, o?: { offset?: number }) => void };

/** Fired with the anchor's id whenever a link on this page is followed. */
export const ANCHOR_EVENT = "setup:anchor";

/**
 * In-page links for /setup. Every jump (tapped link, opened URL, back
 * button) lands below the header and chapter bar, using each target's
 * scroll margin. A link to a help answer opens it, and the phone player
 * hears about links to its steps. Render last, so listeners are ready.
 */
export function SetupAnchors() {
  useEffect(() => {
    const reveal = (id: string): HTMLElement | null => {
      const el = id ? document.getElementById(id) : null;
      if (!el) return null;
      if (el instanceof HTMLDetailsElement) el.open = true;
      window.dispatchEvent(new CustomEvent(ANCHOR_EVENT, { detail: id }));
      return el;
    };
    const idOf = (hash: string) => {
      try {
        return decodeURIComponent(hash.slice(1));
      } catch {
        return "";
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const hash = a?.getAttribute("href") ?? "";
      const el = reveal(idOf(hash));
      if (!el) return;
      // The site-wide handler adds its own fixed offset; this one replaces it.
      e.preventDefault();
      e.stopPropagation();
      if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
      const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
      if (lenis) lenis.scrollTo(el, { offset: 0 });
      else el.scrollIntoView();
      // Move the keyboard along too, without a visible jump.
      if (!el.matches("a, button, details")) {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    };
    const onHash = () => {
      const el = reveal(idOf(window.location.hash));
      if (el) requestAnimationFrame(() => el.scrollIntoView());
    };

    if (window.location.hash) onHash();
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return null;
}
