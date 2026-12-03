/** @type {import('next').NextConfig} */
// PAGES_BASE_PATH=/OquPro/mir npm run export → static site for GitHub Pages.
const basePath = process.env.PAGES_BASE_PATH || "";
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
};
export default nextConfig;
