import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

const controlClassName = cn(
  "w-full rounded-lg bg-surface-1 border border-hairline px-3 py-2 text-sm text-ink",
  "placeholder:text-ink-tertiary transition-colors duration-100",
  "hover:border-hairline-strong",
  "focus:outline-2 focus:-outline-offset-2 focus:outline-primary-focus/50 focus:border-hairline-strong",
  "[appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
);

interface FieldShellProps {
  label: string;
  htmlFor: string;
  hint?: string;
  labelHidden?: boolean;
  className?: string;
  children: ReactNode;
}

function FieldShell({
  label,
  htmlFor,
  hint,
  labelHidden = false,
  className,
  children,
}: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className={cn(
          "text-xs font-medium tracking-[0.3px] text-ink-subtle uppercase",
          labelHidden && "sr-only",
        )}
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs leading-snug text-ink-tertiary">{hint}</p> : null}
    </div>
  );
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  labelHidden?: boolean;
  wrapperClassName?: string;
}

export function TextField({
  label,
  hint,
  labelHidden,
  wrapperClassName,
  className,
  id,
  ...props
}: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      hint={hint}
      labelHidden={labelHidden}
      className={wrapperClassName}
    >
      <input id={fieldId} className={cn(controlClassName, className)} {...props} />
    </FieldShell>
  );
}

/** Text input with a static trailing unit (`%`, currency symbol, ...). */
export interface SuffixTextFieldProps extends Omit<TextFieldProps, "wrapperClassName" | "className"> {
  suffix: string;
}

export function SuffixTextField({
  suffix,
  label,
  hint,
  labelHidden,
  id,
  ...inputProps
}: SuffixTextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} htmlFor={fieldId} hint={hint} labelHidden={labelHidden}>
      <div className="relative">
        <input id={fieldId} {...inputProps} className={cn(controlClassName, "pr-9")} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-ink-tertiary"
        >
          {suffix}
        </span>
      </div>
    </FieldShell>
  );
}

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  labelHidden?: boolean;
  wrapperClassName?: string;
}

export function TextAreaField({
  label,
  hint,
  labelHidden = false,
  wrapperClassName,
  className,
  id,
  ...props
}: TextAreaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} htmlFor={fieldId} hint={hint} labelHidden={labelHidden} className={wrapperClassName}>
      <textarea
        id={fieldId}
        className={cn(controlClassName, "min-h-[88px] resize-y leading-relaxed", className)}
        {...props}
      />
    </FieldShell>
  );
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  labelHidden?: boolean;
  wrapperClassName?: string;
  children: ReactNode;
}

export function SelectField({
  label,
  labelHidden = false,
  wrapperClassName,
  className,
  id,
  children,
  ...props
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      labelHidden={labelHidden}
      className={wrapperClassName}
    >
      <div className="relative">
        <select
          id={fieldId}
          aria-label={labelHidden ? label : undefined}
          className={cn(controlClassName, "cursor-pointer appearance-none pr-9", className)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={15}
          strokeWidth={2}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle"
        />
      </div>
    </FieldShell>
  );
}
