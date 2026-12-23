/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  async rewrites() {
    const backend =
      process.env.BACKEND_INTERNAL_URL ||
      (process.env.VERCEL ? "" : "http://127.0.0.1:8000");
    if (!backend) {
      throw new Error("BACKEND_INTERNAL_URL is required on Vercel");
    }
    return [
      { source: "/api/:path*", destination: `${backend}/api/:path*` },
      { source: "/health", destination: `${backend}/health` },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
