import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: {
    default: "Softroll — Animated numbers for the web",
    template: "%s · Softroll",
  },
  description:
    "Animate numbers with interruptible springs in React.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-[47.5rem] bg-white px-5 leading-[1.6] text-neutral-900 accent-neutral-900">
        {children}
      </body>
    </html>
  );
}
