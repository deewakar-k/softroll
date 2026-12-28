"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitHubIcon } from "./github-icon";

export function SiteHeader() {
  const path = usePathname();

  return (
    <header>
      <nav aria-label="Main" className="-my-3 flex items-center">
        <Link
          href="/"
          aria-current={path === "/" ? "page" : undefined}
          className="mr-auto flex h-11 items-center gap-2 font-medium no-underline"
        >
          <img src="/softroll.svg" width={24} height={24} alt="" />
          Softroll
        </Link>
        <Link
          href="/docs"
          aria-current={path === "/docs" ? "page" : undefined}
          className="flex h-11 items-center px-2 text-muted no-underline transition-colors hover:text-ink focus-visible:text-ink active:text-ink aria-[current=page]:text-ink"
        >
          Docs
        </Link>
        <a
          href="https://github.com/deewakar-k/softroll"
          aria-label="Softroll on GitHub"
          className="-mr-3 flex size-11 items-center justify-center text-muted transition-colors hover:text-ink focus-visible:text-ink"
        >
          <GitHubIcon className="size-5" />
        </a>
      </nav>
    </header>
  );
}
