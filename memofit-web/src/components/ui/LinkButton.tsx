import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "cn";

const toneClass = {
  brand: "text-brand-ink",
  muted: "text-ink-soft hover:text-ink",
  inherit: "text-inherit",
  danger: "text-danger-ink"
} as const;

export interface LinkButtonProps extends Omit<ButtonPrimitive.Props, "type"> {
  tone?: keyof typeof toneClass;
  type?: "button" | "submit";
}

const LinkButton = React.forwardRef<HTMLButtonElement, LinkButtonProps>(
  ({ tone = "brand", type = "button", className, ...props }, ref) => (
    <ButtonPrimitive
      ref={ref}
      type={type}
      data-slot="link-button"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm font-bold underline-offset-2 outline-none transition-colors hover:underline focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline [&_svg]:size-4 [&_svg]:shrink-0",
        toneClass[tone],
        className
      )}
      {...props}
    />
  )
);

LinkButton.displayName = "LinkButton";

export { LinkButton };
