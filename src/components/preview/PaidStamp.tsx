import { cn } from "../../utils/cn";

interface PaidStampProps {
  className?: string;
}

export function PaidStamp({ className }: PaidStampProps) {
  return (
    <div
      aria-label="Invoice Paid Stamp"
      className={cn(
        "relative flex size-20 shrink-0 select-none items-center justify-center rounded-full border-[2.5px] border-emerald-600/90 bg-emerald-500/5 text-emerald-600 -rotate-12 shadow-xs",
        "before:absolute before:inset-1 before:rounded-full before:border before:border-emerald-600/70",
        className,
      )}
    >
      <div className="flex flex-col items-center justify-center">
        <span className="text-[7px] font-black tracking-widest text-emerald-600/80 uppercase select-none">
          ★ ★ ★
        </span>
        <span className="font-black text-base tracking-[0.22em] text-emerald-600 uppercase leading-none my-0.5 ml-0.5 select-none font-mono">
          PAID
        </span>
        <span className="text-[7px] font-black tracking-widest text-emerald-600/80 uppercase select-none">
          ★ ★ ★
        </span>
      </div>
    </div>
  );
}
