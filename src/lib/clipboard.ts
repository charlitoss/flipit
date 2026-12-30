// Copy text, reporting honestly whether it worked. Falls back to a temporary
// textarea where the async Clipboard API is missing or blocked (insecure
// origins, some in-app browsers).
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* fall through to the older way */
  }
  const focused = document.activeElement as HTMLElement | null;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.readOnly = true;
  // On screen but invisible, so the page doesn't scroll. The body turns text
  // selection off, which would leave nothing selected in Safari.
  ta.style.cssText =
    "position:fixed;top:0;left:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    /* not allowed */
  }
  ta.remove();
  focused?.focus({ preventScroll: true });
  return ok;
}
