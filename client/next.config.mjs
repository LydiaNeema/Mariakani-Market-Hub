/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow next/image to show photos stored in Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    // Photos are resized in the browser first (usually well under 1 MB);
    // this limit is a safety net for the upload request.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;