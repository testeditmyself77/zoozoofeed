import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["yahoo-finance2"],
  allowedDevOrigins: [
    "9000-firebase-zoozoofeed-1779088293624.cluster-wurh6gchdjcjmwrw2tqtufvhss.cloudworkstations.dev",
    "*.cluster-wurh6gchdjcjmwrw2tqtufvhss.cloudworkstations.dev",
  ],
};

export default nextConfig;
