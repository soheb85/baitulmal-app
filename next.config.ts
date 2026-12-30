import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost:3000", "192.168.0.101:3000"],
  experimental: {
    serverActions: { bodySizeLimit: "10mb" }, // Restoring a backup sends the whole Excel file. The default is 1 MB
  },
};

export default nextConfig;
