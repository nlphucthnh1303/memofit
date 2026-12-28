import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Spinner } from "./spinner";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border-2 border-transparent font-heading font-extrabold tracking-wide whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-b-4 border-b-primary-edge hover:bg-primary-hover active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        primary:
          "bg-primary text-primary-foreground border-b-4 border-b-primary-edge hover:bg-primary-hover active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        brand:
          "bg-brand text-on-brand border-b-4 border-b-brand-edge hover:bg-brand-hover active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        secondary:
          "border-2 border-border border-b-4 bg-card text-foreground hover:bg-muted active:translate-y-[2px] active:border-b-2 disabled:bg-sunken disabled:text-ink-muted",
        accent:
          "bg-accent text-on-accent border-b-4 border-b-accent-edge hover:brightness-105 active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        danger:
          "bg-destructive text-destructive-foreground border-b-4 border-b-danger-edge hover:brightness-105 active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        destructive:
          "bg-destructive text-destructive-foreground border-b-4 border-b-danger-edge hover:brightness-105 active:translate-y-[2px] active:border-b-2 disabled:bg-active disabled:text-ink-muted disabled:border-b-line-strong",
        outline:
          "border-2 border-border border-b-4 bg-card text-foreground hover:bg-muted active:translate-y-[2px] active:border-b-2 disabled:bg-sunken disabled:text-ink-muted",
        soft:
          "border-2 border-brand-line bg-brand-soft text-brand-ink hover:brightness-[0.98] disabled:opacity-50",
        ghost:
          "bg-transparent text-ink-soft hover:bg-muted hover:text-foreground disabled:opacity-50",
        link:
          "text-brand underline-offset-4 hover:underline disabled:opacity-50"
      },
      size: {
        default:
          "h-10 gap-2 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        md: "h-10 gap-2 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-7 gap-1 rounded-lg px-2.5 text-xs",
        sm: "h-9 gap-1.5 rounded-xl px-3.5 text-xs",
        lg: "h-12 gap-2.5 rounded-2xl px-6 text-[15px]",
        icon: "size-10",
        "icon-xs": "size-7 rounded-lg",
        "icon-sm": "size-8 rounded-xl",
        "icon-lg": "size-11 rounded-2xl"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends Omit<ButtonPrimitive.Props, "type">,
    VariantProps<typeof buttonVariants> {
  type?: "button" | "submit" | "reset";
  isLoading?: boolean;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", isLoading = false, fullWidth = false, disabled, children, type = "button", ...props }, ref) => (
    <ButtonPrimitive
      ref={ref}
      type={type}
      data-slot="button"
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size }), fullWidth && "w-full", className)}
      {...props}
    >
      {isLoading && <Spinner data-icon="inline-start" />}
      {children}
    </ButtonPrimitive>
  )
);

Button.displayName = "Button";

export { Button, buttonVariants, Spinner };
