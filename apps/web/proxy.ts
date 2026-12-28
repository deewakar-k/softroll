export { proxy } from "@databuddy/sdk/agents";

export const config = {
  // Track document requests, including Markdown and plain-text resources.
  matcher: ["/((?!_next/|fonts/|.*\\.(?:png|svg|ico|jpg|webp|js|css)$).*)"],
};
