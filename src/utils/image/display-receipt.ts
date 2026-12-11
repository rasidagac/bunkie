export function displayReceipt(value: null | string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.port &&
      /^[^.]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname)
      ? url.href
      : null;
  } catch {
    return null;
  }
}
