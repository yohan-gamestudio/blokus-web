import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL || "http://localhost:8080";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      { source: "/users", destination: `${backendUrl}/users` },
      { source: "/games/:path*", destination: `${backendUrl}/games/:path*` },
      { source: "/chat", destination: `${backendUrl}/chat` },
    ];
  },
};

export default nextConfig;
