"use client";

import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BackInStockBanner } from "@/components/landing/BackInStockBanner";

/**
 * Renders the global navbar + footer around the page, but hides them on
 * checkout routes, which use their own minimal chrome. The success page is
 * the exception - it closes with the universal footer.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Not `pathname === "/"`: on Vercel the server can see the homepage as
  // "/index", so the banner was missing from the HTML and React threw the
  // whole page away and redrew it. The route itself is the same on both sides.
  const isHome = useSelectedLayoutSegment() === null;
  const hideChrome =
    (pathname?.startsWith("/checkout") &&
      !pathname?.startsWith("/checkout/success")) ||
    pathname?.startsWith("/launch") ||
    false;

  return (
    <>
      {isHome && <BackInStockBanner />}
      {!hideChrome && <Header />}
      <main id="main" className="relative">
        {children}
      </main>
      {!hideChrome && <Footer />}
    </>
  );
}
