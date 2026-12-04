import type { NextConfig } from "next";

/**
 * Images that must stay out of Google Images - only the camera shots
 * (/buyproduct, camera.webp, og-image) are meant to be indexed. Served with
 * `X-Robots-Tag: noindex`, which Google reads for images. Don't also block
 * these in robots.txt: a crawler that can't fetch them never sees the header.
 */
const NOINDEX_DIRS = ["story", "vhsmoclicks"];
const NOINDEX_FILES = ["heroLatest.webp", "heroNewDim.webp", "heroNew2.webp"];

const noindexHeader = { key: "X-Robots-Tag", value: "noindex" };

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets a second `next dev` run against this checkout without corrupting the
  // first one's build output - two webpack processes sharing .next/ interleave
  // their manifest writes and produce truncated JSON. Unset = normal ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async headers() {
    const dirs = NOINDEX_DIRS.join("|");
    const files = NOINDEX_FILES.map((f) => f.replace(".", "\\.")).join("|");
    return [
      // The optimized copies Google actually finds in the <img>/srcset
      // (/_next/image?url=%2Fstory%2F...), matched on the source `url` param.
      {
        source: "/_next/image",
        has: [
          {
            type: "query" as const,
            key: "url",
            value: `(?:/|%2F)(?:(?:${dirs})(?:/|%2F).*|(?:${files}))`,
          },
        ],
        headers: [noindexHeader],
      },
      // ...and the originals served straight from /public.
      ...NOINDEX_DIRS.map((dir) => ({
        source: `/${dir}/:path*`,
        headers: [noindexHeader],
      })),
      ...NOINDEX_FILES.map((file) => ({
        source: `/${file}`,
        headers: [noindexHeader],
      })),
    ];
  },
  // Marketing links shared as /src=<source> (e.g. Instagram DMs) are malformed:
  // the browser treats `src=...` as a path segment, which 404s. Rewrite it into
  // a real `?src=` query param so analytics can read it. The `#reserve` fragment
  // is reapplied by the browser across the redirect, so the page still scrolls
  // to the reserve section.
  async redirects() {
    return [
      {
        source: "/src=:source",
        destination: "/?src=:source",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
