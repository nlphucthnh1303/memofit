import * as React from "react";
import { Button, type ButtonProps } from "./button";

const sizeMap = { xs: "icon-xs", sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;

export interface IconButtonProps extends Omit<ButtonProps, "size" | "aria-label"> {
  label: string;
  size?: keyof typeof sizeMap;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, size = "sm", variant = "ghost", title, children, ...props }, ref) => (
    <Button ref={ref} variant={variant} size={sizeMap[size]} aria-label={label} title={title ?? label} {...props}>
      {children}
    </Button>
  )
);

IconButton.displayName = "IconButton";

export { IconButton };
