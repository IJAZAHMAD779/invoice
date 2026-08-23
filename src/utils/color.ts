/** Expand 3-digit hex to 6-digit form (#abc -> #aabbcc). */
export function normalizeHex(hex: string): string {
  const value = hex.replace("#", "");
  return value.length === 3
    ? value
        .split("")
        .map((char) => char + char)
        .join("")
    : value;
}

/** Relative luminance test used to pick readable foregrounds on accent fills. */
export function isLightHex(hex: string): boolean {
  const value = normalizeHex(hex);
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

/** Append an alpha channel to a hex color (#rrggbb + "aa"). */
export function withAlpha(accent: string, alpha: string): string {
  return `#${normalizeHex(accent)}${alpha}`;
}

function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

/** Convert 0-255 RGB channels to a lowercase `#rrggbb` string. */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) => clampChannel(value).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Parse a user-typed color into normalized `#rrggbb`. Accepts 3/6-digit hex
 * (`#6366F1`, `abc`) and functional/loose RGB forms (`rgb(99,102,241)`,
 * `99 102 241`). Returns `null` for anything unparseable.
 */
export function parseColorInput(input: string): string | null {
  const value = input.trim().toLowerCase();
  if (value === "") return null;

  const hexMatch = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value);
  if (hexMatch) {
    return `#${normalizeHex(hexMatch[1])}`;
  }

  const rgbMatch =
    /^(?:rgb)?a?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+\d{1,3}(?:\.\d+)?%?)?\s*\)?$/.exec(
      value,
    );
  if (rgbMatch) {
    const [, r, g, b] = rgbMatch;
    if (Number(r) > 255 || Number(g) > 255 || Number(b) > 255) return null;
    return rgbToHex(Number(r), Number(g), Number(b));
  }

  const looseMatch = /^(\d{1,3})[\s,.]+(\d{1,3})[\s,.]+(\d{1,3})$/.exec(value);
  if (looseMatch) {
    const [, r, g, b] = looseMatch;
    if (Number(r) > 255 || Number(g) > 255 || Number(b) > 255) return null;
    return rgbToHex(Number(r), Number(g), Number(b));
  }

  return null;
}

/** Convert HSL (h: 0-360, s: 0-100, l: 0-100) to hex string `#rrggbb`. */
export function hslToHex(h: number, s: number, l: number): string {
  const normH = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const lum = l / 100;
  const a = sat * Math.min(lum, 1 - lum);
  const f = (n: number) => {
    const k = (n + normH / 30) % 12;
    const color = lum - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return clampChannel(color * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Extract hue (0-360) from a hex color string. */
export function hexToHue(hex: string): number {
  const value = normalizeHex(hex.replace("#", ""));
  if (value.length !== 6) return 235;
  const r = Number.parseInt(value.slice(0, 2), 16) / 255;
  const g = Number.parseInt(value.slice(2, 4), 16) / 255;
  const b = Number.parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 235;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else if (max === b) h = ((r - g) / d + 4) * 60;
  return Math.round(h);
}

