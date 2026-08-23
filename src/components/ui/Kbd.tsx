import type { ReactNode } from "react";

/** Compact keyboard-shortcut badge used in buttons, tooltips, and hints. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex items-center rounded border border-hairline bg-canvas px-1 py-px font-mono text-[10px] leading-4 font-normal text-ink-subtle">
      {children}
    </kbd>
  );
}
