import type { Metadata, Viewport } from "next";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource/space-mono/latin-400.css";
import "./globals.css";
import { Sounds } from "@/components/Sounds";

// The two fonts of the opening, fetched with the page so the words do not change shape.
const fonts = [
  new URL("../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2", import.meta.url),
  new URL("../../node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2", import.meta.url),
].map(String);
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const title = "Super Shiny BUP Mocks · two marathon sessions and six mocks";
const description = "A two week program for BUP FBS and BBA General by three IBAites: Super Shiny BUP English Session, Super Shiny BUP Math Session and six mock tests, 2 to 15 January.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  title, description,
  alternates: { canonical: `${base}/` },
  icons: { icon: `${base}/icon.svg` },
  openGraph: { title, description, url: `${base}/`, siteName: "Super Shiny BUP Mocks", type: "website", images: [{ url: `${base}/og.jpg?v=2`, width: 1200, height: 630, alt: "Super Shiny BUP Mocks: from scratch to exam ready in two weeks" }] },
  twitter: { card: "summary_large_image", title, description, images: [`${base}/og.jpg?v=2`] },
};
export const viewport: Viewport = { themeColor: "#D9082C", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head>{fonts.map((f) => <link key={f} rel="preload" as="font" type="font/woff2" href={f} crossOrigin="anonymous" />)}</head><body>{children}<Sounds /></body></html>;
}
