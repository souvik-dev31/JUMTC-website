import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  images: {
    // allow images from unsplash (and useful CDNs). Use remotePatterns for fine-grained control.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/**",
      },
      // add other hosts you use, for example:
      // {
      //   protocol: "https",
      //   hostname: "cdn.example.com",
      //   pathname: "/**",
      // },
    ],
    // Optionally set a loader or deviceSizes if you want custom sizing, e.g.:
    // deviceSizes: [640, 768, 1024, 1280, 1600],
  },
};

export default nextConfig;
