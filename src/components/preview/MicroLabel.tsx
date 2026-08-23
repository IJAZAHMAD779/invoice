import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

/** Tiny uppercase section label shared by the print templates. */
export function MicroLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-[11px] font-semibold tracking-[2px] text-slate-400 uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}
