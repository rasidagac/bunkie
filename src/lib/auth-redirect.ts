const INTERNAL_ORIGIN = "https://bunkie.invalid";

export function safeGroupDestination(value: null | string) {
  if (!value?.startsWith("/") || value.startsWith("//")) return "/groups";
  try {
    const target = new URL(value, INTERNAL_ORIGIN);
    const path = target.pathname;
    if (
      target.origin === INTERNAL_ORIGIN &&
      (path === "/groups" || path.startsWith("/groups/"))
    ) {
      return path + target.search + target.hash;
    }
  } catch {
    return "/groups";
  }
  return "/groups";
}
