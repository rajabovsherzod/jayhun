/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
    },
    turbopack: {
        // Help Turbopack resolve the workspace root correctly
        root: ".",
    },
    images: {
        unoptimized: process.env.NODE_ENV === "development",
        remotePatterns: [
            { protocol: "https", hostname: "lh3.googleusercontent.com" },
            { protocol: "https", hostname: "images.unsplash.com" },
            { protocol: "https", hostname: "res.cloudinary.com" },
            { protocol: "http", hostname: "localhost", port: "5001", pathname: "/**" },
        ],
    },
};

export default nextConfig;
