import type { NextConfig } from "next";

export const basePath = process.env.BASE_PATH ?? "/super-shiny-bup-mocks";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
export default config;
