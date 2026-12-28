import * as React from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { CalendarBlank } from "@phosphor-icons/react";
import { cn } from "cn";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  placeholder = "Chọn ngày",
  disabled = false,
  className
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "h-10 w-full justify-start border-2 border-b-2 border-input bg-surface px-3.5 text-left font-normal hover:bg-muted active:translate-y-0",
              !value && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <CalendarBlank data-icon="inline-start" className="text-muted-foreground" />
        <span className="truncate">
          {value ? format(value, "dd/MM/yyyy", { locale: vi }) : placeholder}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(selected) => {
            onChange?.(selected);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
