export function resolveCallbackURL(origin: string, input?: string): string {
  const fallback = origin + "/";

  if (!input) return fallback;

  // Allow only relative paths
  if (input.startsWith("/") && !input.startsWith("//")) {
    return origin + input;
  }

  // Allow same-origin absolute URLs only
  try {
    const url = new URL(input);
    if (url.origin === origin) {
      return url.origin + url.pathname + url.search;
    }
  } catch {
    console.warn("Invalid callback URL:", input);
  }

  return fallback;
}
