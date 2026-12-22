import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages rendered per request (such as /signup, which reads its query) would
  // otherwise stream their title and canonical link into the <body> for every
  // visitor not on Next's bot list, and Googlebot isn't on it. Google ignores a
  // canonical link outside <head>. The metadata here is static, so resolving it
  // up front costs nothing.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wheelwise-files.s3.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    // The town pages were one page with the town's name swapped in, which
    // Google treats as doorway pages. The hub covers the whole country.
    const towns = [
      "nairobi",
      "mombasa",
      "kisumu",
      "nakuru",
      "eldoret",
      "thika",
      "malindi",
      "kitale",
    ];
    return towns.map((town) => ({
      source: `/motor-insurance/${town}`,
      destination: "/motor-insurance",
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
