import type { NextConfig } from "next";

// SITE_DOMAIN=example.com npm run build makes the version for your own domain, served from its root.
// Without it, the build is for the GitHub Pages link.
const domain = process.env.SITE_DOMAIN ?? "";
export const basePath = domain ? "" : "/super-shiny-bup-mocks";
const siteUrl = domain ? `https://${domain}` : "https://jirajin.github.io";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_SITE_URL: siteUrl },
};
export default config;
