import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

interface FieldErrorProps {
  /** The error message. When empty / undefined nothing renders. */
  children?: React.ReactNode;
  /** Links the message to its input via `aria-describedby`. */
  id?: string;
  className?: string;
}

/**
 * Inline, field-level validation message — a small destructive-toned line
 * with a leading icon, shown directly under the offending input. Pair the
 * input with `aria-invalid` and `aria-describedby={id}` so the error is
 * announced to assistive tech.
 */
export function FieldError({
  children,
  id,
  className,
}: FieldErrorProps): React.JSX.Element | null {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-center gap-1.5 text-xs text-destructive",
        className,
      )}
    >
      <AlertCircle className="size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
