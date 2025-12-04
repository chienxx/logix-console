import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DateRangeQuickSelectProps {
  onSelect: (range: { start: Date; end: Date }) => void;
  className?: string;
}

const quickRanges = [
  {
    label: "最近15分钟",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 15 * 60 * 1000);
      return { start, end };
    },
  },
  {
    label: "最近1小时",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 60 * 60 * 1000);
      return { start, end };
    },
  },
  {
    label: "最近6小时",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 6 * 60 * 60 * 1000);
      return { start, end };
    },
  },
  {
    label: "最近24小时",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
      return { start, end };
    },
  },
  {
    label: "最近7天",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
      return { start, end };
    },
  },
  {
    label: "最近30天",
    getValue: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
      return { start, end };
    },
  },
];

/**
 * 日期范围快捷选择
 * 提供常用时间范围的快速选择按钮
 */
export function DateRangeQuickSelect({
  onSelect,
  className,
}: DateRangeQuickSelectProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {quickRanges.map((range) => (
        <Button
          key={range.label}
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelect(range.getValue())}
          className="h-9 text-xs"
        >
          {range.label}
        </Button>
      ))}
    </div>
  );
}
