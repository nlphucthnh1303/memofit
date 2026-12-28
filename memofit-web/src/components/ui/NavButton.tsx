import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const navButtonVariants = cva(
  "outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        sidebar:
          "flex w-full items-center gap-3 h-11 px-3.5 rounded-xl border-2 border-transparent font-heading text-sm font-bold text-left text-ink-soft hover:bg-muted hover:text-ink [&_svg]:size-5 [&_svg]:text-ink-muted data-[active=true]:bg-brand-soft data-[active=true]:border-brand-line data-[active=true]:text-brand-ink data-[active=true]:[&_svg]:text-brand",
        bottom:
          "flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold leading-none text-ink-muted hover:text-ink [&_svg]:size-[18px] data-[active=true]:bg-brand-soft data-[active=true]:text-brand-ink",
        menu:
          "flex w-full items-center gap-3 h-12 px-3.5 rounded-xl text-sm font-bold text-left text-ink hover:bg-muted [&_svg]:size-5 [&_svg]:text-ink-muted data-[active=true]:bg-brand-soft data-[active=true]:text-brand-ink data-[active=true]:[&_svg]:text-brand",
        quiet:
          "flex w-full items-center gap-3 h-10 px-3.5 rounded-xl text-sm font-bold text-left text-ink-soft hover:bg-muted hover:text-ink [&_svg]:size-4 [&_svg]:text-ink-muted"
      },
      tone: {
        default: "",
        danger: "text-danger-ink hover:bg-danger-soft hover:text-danger-ink [&_svg]:text-danger-ink"
      }
    },
    defaultVariants: { variant: "sidebar", tone: "default" }
  }
);

export interface NavButtonProps extends Omit<ButtonPrimitive.Props, "type">, VariantProps<typeof navButtonVariants> {
  active?: boolean;
}

const NavButton = React.forwardRef<HTMLButtonElement, NavButtonProps>(
  ({ active = false, variant, tone, className, ...props }, ref) => (
    <ButtonPrimitive
      ref={ref}
      type="button"
      data-slot="nav-button"
      data-active={active}
      aria-current={active ? "page" : undefined}
      className={cn(navButtonVariants({ variant, tone }), className)}
      {...props}
    />
  )
);

NavButton.displayName = "NavButton";

export { NavButton };
