import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const choiceCardVariants = cva(
  "group/choice text-left border-2 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        card: "rounded-2xl bg-surface border-line hover:border-line-strong data-[selected=true]:border-brand data-[selected=true]:ring-3 data-[selected=true]:ring-brand/15",
        tile: "rounded-xl bg-surface border-line hover:bg-muted data-[selected=true]:bg-brand-soft data-[selected=true]:border-brand data-[selected=true]:text-brand-ink",
        raised:
          "rounded-xl bg-surface border-line border-b-4 hover:bg-muted active:translate-y-[2px] active:border-b-2 data-[selected=true]:bg-brand-soft data-[selected=true]:border-brand data-[selected=true]:text-brand-ink",
        chip: "rounded-lg bg-surface border-line text-ink-soft hover:bg-muted data-[selected=true]:bg-brand-soft data-[selected=true]:border-brand-line data-[selected=true]:text-brand-ink",
        step: "rounded-lg bg-surface border-line text-ink-soft hover:bg-muted data-[selected=true]:bg-primary data-[selected=true]:border-primary data-[selected=true]:text-on-primary"
      }
    },
    defaultVariants: { variant: "card" }
  }
);

export interface ChoiceCardProps
  extends Omit<ButtonPrimitive.Props, "type" | "role">,
    VariantProps<typeof choiceCardVariants> {
  selected?: boolean;
  semantics?: "toggle" | "radio" | "step" | "plain";
}

const ChoiceCard = React.forwardRef<HTMLButtonElement, ChoiceCardProps>(
  ({ selected = false, semantics = "toggle", variant, className, ...props }, ref) => (
    <ButtonPrimitive
      ref={ref}
      type="button"
      data-slot="choice-card"
      data-selected={selected}
      role={semantics === "radio" ? "radio" : undefined}
      aria-checked={semantics === "radio" ? selected : undefined}
      aria-pressed={semantics === "toggle" ? selected : undefined}
      aria-current={semantics === "step" && selected ? "step" : undefined}
      className={cn(choiceCardVariants({ variant }), className)}
      {...props}
    />
  )
);

ChoiceCard.displayName = "ChoiceCard";

export { ChoiceCard, choiceCardVariants };
