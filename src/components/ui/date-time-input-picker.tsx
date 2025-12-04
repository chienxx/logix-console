import {
  DateTimePicker,
  type DateTimePickerProps,
} from "@/components/ui/datetime-picker";
import { DateTimeInput } from "@/components/ui/datetime-input";
import { cn } from "@/lib/utils";

type DateTimeInputPickerProps = DateTimePickerProps & {
  /**
   * 自定义输入框显示格式
   */
  inputFormat?: string;
  /**
   * 输入框额外样式
   */
  inputClassName?: string;
};

export function DateTimeInputPicker({
  inputFormat = "yyyy-MM-dd HH:mm:ss",
  inputClassName,
  value,
  onChange,
  clearable,
  timezone,
  ...pickerProps
}: DateTimeInputPickerProps) {
  return (
    <DateTimePicker
      {...pickerProps}
      value={value}
      onChange={onChange}
      clearable={clearable}
      timezone={timezone}
      renderTrigger={({ value: displayValue, open, setOpen, disabled }) => (
        <DateTimeInput
          value={displayValue}
          format={inputFormat}
          onChange={onChange}
          clearable={clearable}
          disabled={disabled}
          timezone={timezone}
          className={cn("h-9", inputClassName)}
          onCalendarClick={() => {
            if (!disabled) {
              setOpen(!open);
            }
          }}
        />
      )}
    />
  );
}
