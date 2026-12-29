import { DatabuddyProvider } from "@databuddy/sdk/react";
import type { Viewport } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { AuthorLink } from "./author-link";
import { SiteHeader } from "./site-header";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light",
  themeColor: "#ffffff",
};

const deployment =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (deployment ? `https://${deployment}` : "http://localhost:3001"),
  ),
  title: "Softroll",
  description: "Animate numbers with interruptible springs in React.",
};

export default function Layout({ children }: { children: ReactNode }) {
  for (const font of ["AlloVariable", "PaperMono-Regular"]) {
    preload(`/fonts/webfonts/${font}.woff2`, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }

  return (
    <html lang="en">
      <body className="mx-auto max-w-[47.5rem] bg-white px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] leading-[1.6] text-neutral-900 accent-neutral-900">
        <div className="@container mx-auto flex max-w-[34.375rem] flex-col gap-6 pt-8 pb-6 font-allo text-sm/5 font-[460] tracking-[-0.00563rem] text-ink antialiased min-[60rem]:pt-20">
          <SiteHeader />
          {children}
          <footer
            id="acknowledgements"
            className="flex flex-col mt-10 gap-3.5 text-xs/4 font-normal tracking-normal text-muted [&_a]:transition-colors [&_a:hover]:text-ink [&_a:focus-visible]:text-ink"
          >
            <h2>Acknowledgements</h2>
            <p className="text-pretty">
              Softroll’s motion was inspired by Apple’s macOS volume control.
            </p>
            <p>
              Thank you{" "}
              <a
                href="https://x.com/briedbotato"
                target="_blank"
                rel="noopener"
                className="underline"
              >
                Jeiwinfrey
              </a>{" "}
              for reviewing an early version.
            </p>
            <p>
              Crafted by <AuthorLink />
            </p>
          </footer>
        </div>
        {process.env.NEXT_PUBLIC_DATABUDDY_CLIENT_ID && (
          <DatabuddyProvider
            clientId={process.env.NEXT_PUBLIC_DATABUDDY_CLIENT_ID}
            autocapture={{ webVitals: true, errors: true, outgoingLinks: true }}
          />
        )}
      </body>
    </html>
  );
}
