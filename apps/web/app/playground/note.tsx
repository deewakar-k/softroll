import { Caveat } from "next/font/google";

export const handwriting = Caveat({ subsets: ["latin"] });

// A handwritten margin note. It appears while its closest `.noted` parent is
// hovered or keyboard focused, or for as long as that parent has data-shown.
// The curl in the arrow echoes the spiral in the logo.
export function Note({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      className={`note pointer-events-none absolute top-1/2 left-full hidden w-46 -translate-y-1/2 items-center gap-2 min-[60rem]:flex ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 34 20"
        className="w-8.5 shrink-0 fill-none stroke-[#81adec]"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path pathLength="1" d="M32 7c-3 6-10 9-13.500 5.500S20 3 23 6s-3 11-20 6" />
        <path pathLength="1" d="M8.500 8 3 12l6 4.500" />
      </svg>
      <span
        className={`note-text -rotate-2 text-xl/5 text-balance text-neutral-600 ${handwriting.className}`}
      >
        {children}
      </span>
    </span>
  );
}
