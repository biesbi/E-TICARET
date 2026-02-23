import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ['iyzipay'],
  output: "standalone",
};

export default nextConfig;
