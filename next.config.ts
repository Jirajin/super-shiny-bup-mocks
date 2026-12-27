import type { NextConfig } from "next";

// The site is served from the root of this domain. public/CNAME tells GitHub Pages the same name.
// An empty SITE_DOMAIN builds for the plain GitHub Pages link instead.
const domain = process.env.SITE_DOMAIN ?? "supershinymocks.com";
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
