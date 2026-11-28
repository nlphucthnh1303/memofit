import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent font-bold whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        default: "bg-primary-soft text-success-ink border-success-line",
        brand: "bg-brand-soft text-brand-ink border-brand-line",
        neutral: "bg-muted text-ink-soft border-border",
        secondary: "bg-muted text-ink-soft border-border",
        accent: "bg-accent-soft text-accent-ink border-accent-edge/40",
        success: "bg-success-soft text-success-ink border-success-line",
        danger: "bg-danger-soft text-danger-ink border-danger-line",
        destructive: "bg-danger-soft text-danger-ink border-danger-line",
        outline: "border-border bg-surface text-foreground",
        ghost: "bg-transparent text-muted-foreground",
        link: "text-brand underline-offset-4 hover:underline"
      },
      size: {
        sm: "h-5 px-2 py-0.5 text-[11px]",
        md: "h-6 px-2.5 py-0.5 text-xs"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "md"
    }
  }
);

export type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

function Badge({ className, variant = "default", size = "md", render, ...props }: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size }), className)
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant
    }
  });
}

export { Badge, badgeVariants };
