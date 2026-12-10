/** @type {import('next').NextConfig} */
const nextConfig = {
  // Preview, managed tests, and production builds must not overwrite each other.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

module.exports = nextConfig;
