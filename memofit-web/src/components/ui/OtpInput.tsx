import * as React from "react";
import { cn } from "cn";

export interface OtpInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

function OtpInput({ value, onChange, autoFocus = false, disabled = false, invalid = false, className }: OtpInputProps) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);

  React.useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const setDigit = (index: number, raw: string) => {
    const typed = raw.replace(/\D/g, "");
    const digits = typed.length === 2 && value[index] && typed.startsWith(value[index]) ? typed.slice(1) : typed;
    if (digits.length > 1) {
      const next = [...value];
      digits.split("").forEach((char, offset) => {
        if (index + offset < next.length) next[index + offset] = char;
      });
      onChange(next);
      refs.current[Math.min(index + digits.length, value.length - 1)]?.focus();
      return;
    }
    const next = [...value];
    next[index] = digits;
    onChange(next);
    if (digits && index < value.length - 1) refs.current[index + 1]?.focus();
  };

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) {
      return;
    }
    event.preventDefault();
    const startIndex = pasted.length >= value.length ? 0 : index;
    const next = [...value];
    pasted
      .slice(0, value.length - startIndex)
      .split("")
      .forEach((char, offset) => {
        next[startIndex + offset] = char;
      });
    onChange(next);
    const focusIndex = Math.min(startIndex + pasted.length, value.length - 1);
    refs.current[focusIndex]?.focus();
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !value[index] && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < value.length - 1) refs.current[index + 1]?.focus();
  };

  return (
    <div
      role="group"
      aria-label="Mã xác thực"
      className={cn("grid gap-2", className)}
      style={{ gridTemplateColumns: `repeat(${value.length}, minmax(0, 1fr))` }}
    >
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={value.length}
          aria-label={`Chữ số ${index + 1}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={digit}
          onChange={(event) => setDigit(index, event.target.value)}
          onPaste={(event) => handlePaste(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.target.select()}
          className="w-full min-w-0 h-12 text-center font-heading text-xl font-extrabold tabular-nums rounded-xl border-2 border-input bg-surface text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20 aria-invalid:border-destructive disabled:bg-muted disabled:opacity-60"
        />
      ))}
    </div>
  );
}

export { OtpInput };
