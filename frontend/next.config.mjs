/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ["avatars.githubusercontent.com", "lh3.googleusercontent.com"],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: process.env.NEXT_PUBLIC_API_URL
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/:path*`
          : "http://localhost:8000/api/v1/:path*",
      },
      {
        source: "/ws/:path*",
        destination: process.env.NEXT_PUBLIC_WS_URL
          ? process.env.NEXT_PUBLIC_WS_URL.replace(/^ws(s)?:\/\//, "http$1://") + "/ws/:path*"
          : "http://localhost:8000/ws/:path*",
      },
    ];
  },
};

export default nextConfig;
