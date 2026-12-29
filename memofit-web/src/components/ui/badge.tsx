import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-md border-0 font-semibold whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        default: "bg-muted text-ink-soft",
        brand: "bg-brand-soft text-brand-ink",
        neutral: "bg-muted text-ink-soft",
        secondary: "bg-muted text-ink-soft",
        accent: "bg-accent-soft text-accent-ink",
        pro: "bg-primary text-on-primary",
        success: "bg-success-soft text-success-ink",
        danger: "bg-danger-soft text-danger-ink",
        destructive: "bg-danger-soft text-danger-ink",
        outline: "border border-line bg-surface text-ink-soft",
        ghost: "bg-transparent text-muted-foreground",
        link: "text-brand underline-offset-4 hover:underline"
      },
      size: {
        sm: "h-5 px-1.5 text-xs",
        md: "h-6 px-2 text-xs"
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
