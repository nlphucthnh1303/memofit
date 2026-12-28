import { cn } from "cn"
import { CircleNotch, type IconProps } from "@phosphor-icons/react"

function Spinner({ className, ...props }: IconProps) {
  return (
    <CircleNotch data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
