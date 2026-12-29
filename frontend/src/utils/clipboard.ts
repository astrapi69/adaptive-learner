/**
 * Clipboard utilities.
 *
 * Wraps ``navigator.clipboard.writeText`` so callers can ignore the
 * permission/security failure paths. Returns a boolean instead of
 * throwing — UI sites just need to render a success/failure badge.
 *
 * The native API needs a secure context (HTTPS or localhost). On
 * non-secure pages or when the user denies clipboard permission,
 * the call rejects and we surface ``false``.
 */

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Whether this browser offers to read the clipboard at all. */
export function canReadClipboard(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.clipboard?.readText === "function"
  );
}

/**
 * Read the clipboard's text; call it from a tap or click.
 *
 * @returns The text, or ``null`` when the browser or the user refuses.
 */
export async function readFromClipboard(): Promise<string | null> {
  if (!canReadClipboard()) return null;
  try {
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
}
