import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "topsupplementsonline.com",
    "www.topsupplementsonline.com",
    "*.topsupplementsonline.com",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.topsupplementsonline.com",
      },
      {
        protocol: "https",
        hostname: "topsupplementsonline.com",
      },
      {
        protocol: "https",
        hostname: "*.topsupplementsonline.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "topsupplementsonline.com",
          },
        ],
        destination: "https://www.topsupplementsonline.com/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
