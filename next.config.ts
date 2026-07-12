import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactCompiler: false,
  serverExternalPackages: ["better-auth"],
  output: "standalone",
  staticPageGenerationTimeout: 300,
};

export default nextConfig;
