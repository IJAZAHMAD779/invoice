export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const source = navigator.platform ?? navigator.userAgent;
  return /Mac|iPhone|iPad|iPod/i.test(source);
}

/** Human label for the modifier key used in shortcut badges ("⌘" / "Ctrl"). */
export function modKeyLabel(): string {
  return isApplePlatform() ? "\u2318" : "Ctrl";
}
