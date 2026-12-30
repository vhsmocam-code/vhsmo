"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { flyToCart } from "@/lib/fly-to-cart";
import { cn } from "@/lib/utils";
import { SHOP_HREF } from "@/lib/landing";
import { stageFor } from "@/lib/pdp";
import { productHref } from "@/lib/products";
import { useDefaultProduct, useProducts } from "@/lib/products-context";

const navLinks = [
  { label: "Shop", href: SHOP_HREF },

  { label: "Story", href: "/#story" },
  { label: "Shot on VHSMO", href: "/#photos" },
  { label: "Reviews", href: "/#review-wall" },
  { label: "FAQ", href: "/#faq" },
  { label: "Track order", href: "/track-order" },
];

export function Header() {
  const { count, openCart, isHydrated, addItem } = useCart();
  // The header sells the first in-stock finish from the products table, so
  // its Reserve merges into the same cart line as the panel's.
  const product = useDefaultProduct();
  const products = useProducts();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Reserve = drop the camera in the cart (addItem also opens the drawer).
  // When triggered from a visible button, fly the product to the cart first.
  const reserve = async (source?: HTMLElement | null) => {
    if (!product || product.stock <= 0) return;
    const image = product.images[0]!.src;
    if (source) await flyToCart(source, image);
    addItem({
      id: product.id,
      name: product.name,
      variant: product.color,
      price: product.price,
      image,
    });
  };

  // Pages that open on a light (paper) surface need dark nav until the
  // header picks up its dark backdrop on scroll.
  const lightTop =
    !!pathname &&
    (pathname.startsWith("/product") ||
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/careers/") ||
      pathname.startsWith("/legal"));
  // Product pages open on the finish's own colour (lib/pdp.ts); only some of
  // those backdrops take dark text.
  const onStage = !!pathname && pathname.startsWith("/products/");
  const stageProduct = products.find((p) => pathname === productHref(p)) ?? product;
  const darkStage = onStage && stageFor(stageProduct).tone === "light";
  // The setup guide opens on deep blue with yellow type, logo included.
  const blueTop = pathname === "/setup" && !scrolled;
  const darkText = lightTop && !scrolled && !darkStage;

  // On light-surface pages (policy pages, the checkout success page) the white
  // wordmark is invisible against the paper until the header picks up its dark
  // backdrop on scroll, so show the brown mark at the top and swap to the white
  // mark once scrolled.
  const brownLogoTop =
    !!pathname &&
    !scrolled &&
    (pathname.startsWith("/legal") ||
      pathname.startsWith("/careers/") ||
      pathname.startsWith("/checkout/success") ||
      (onStage && !darkStage));
  const logo = brownLogoTop
    ? { src: "/brownTrans.png", width: 748, height: 679 }
    : { src: "/whiteTrans.png", width: 748, height: 679 };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  return (
   <div className="sticky top-0 z-50 h-0">
  <header
    className={cn(
      "h-16 sm:h-20",
      darkText ? "text-darkroom" : blueTop ? "text-kodak" : "text-halide",
      scrolled
        ? cn(
            "border-b border-halide/10",
            // Solid over the yellow job header, which otherwise shows through as olive.
            pathname?.startsWith("/careers/") ? "bg-darkroom" : "bg-darkroom/85",
          )
        : "bg-transparent"
    )}
  >
      <div className="shell flex h-16 items-center justify-between sm:h-20">
        <Link
          href="/"
          aria-label="VHSMO home"
          className="-rotate-2 leading-none transition-transform hover:rotate-0"
        >
          {blueTop ? (
            // The wordmark's own shape, filled with the text colour.
            <span
              aria-hidden
              className="block aspect-[748/679] h-9 bg-current [mask-image:url(/whiteTrans.png)] [mask-size:contain] sm:h-10"
            />
          ) : (
            <Image
              src={logo.src}
              alt="VHSMO"
              width={logo.width}
              height={logo.height}
              priority
              sizes="48px"
              className="h-9 w-auto sm:h-10"
            />
          )}
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "text-[0.9rem] font-medium transition-colors",
                blueTop
                  ? "text-kodak hover:text-overexpose"
                  : darkText
                  ? "text-darkroom/80 hover:text-darkroom"
                  : darkStage && !scrolled
                    ? "text-overexpose hover:text-kodak"
                    : "text-halide/85 hover:text-kodak",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
        
          <button
            type="button"
            data-cart-icon
            onClick={openCart}
            aria-label={`Open cart${isHydrated && count > 0 ? ` (${count} items)` : ""}`}
            className="tap-target relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-halide/10"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {isHydrated && count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-kodak text-[0.65rem] font-bold text-darkroom"
              >
                {count}
              </motion.span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="tap-target flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-halide/10 md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-0 z-50 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-darkroom md:hidden"
            data-lenis-prevent
          >
            <div className="container-px flex h-16 items-center justify-between">
              <Image
                src="/yellowLogo.png"
                alt="VHSMO"
                width={2311}
                height={679}
                sizes="96px"
                className="h-6 w-auto -rotate-2"
              />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-halide hover:bg-halide/10"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <nav
              aria-label="Mobile"
              className="container-px flex flex-1 flex-col py-4 pb-[max(2rem,env(safe-area-inset-bottom))]"
            >
              <div className="my-auto flex flex-col gap-2">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="display block py-3 text-[clamp(1.75rem,9vw,2.25rem)] text-overexpose transition-colors hover:text-kodak"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-8"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    reserve();
                  }}
                  className="font-marker inline-block -rotate-2 bg-kodak px-8 py-4 text-2xl text-darkroom"
                >
                  Order Now →
                </button>
              </motion.div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
