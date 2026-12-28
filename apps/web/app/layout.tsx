import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: {
    default: "Softroll — Animated numbers for the web",
    template: "%s · Softroll",
  },
  description:
    "Animate numbers with interruptible springs in React or vanilla JavaScript.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            Softroll
          </Link>
          <nav aria-label="Main">
            <Link href="/docs">Docs</Link>
            <a href="https://github.com/deewakar-k/softroll">GitHub</a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
