import { type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

interface LogoProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  size?: number;
  showText?: boolean;
  label?: string;
}

export const Logo = ({
  size = 32,
  showText = true,
  label,
  className,
  ...props
}: LogoProps) => {
  const iconSize = size;
  const gap = showText ? size * 0.25 : 0;

  return (
    <div
      className={cn("inline-flex items-center", className)}
      style={{ gap: `${gap}px` }}
      role={label ? "img" : "presentation"}
      aria-label={label}
      {...props}
    >
      {/* Logo Icon - 六边形网格设计，象征分布式系统和日志链路追踪 */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <defs>
          <linearGradient
            id="logix-gradient-1"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" className="[stop-color:oklch(var(--primary))]" />
            <stop
              offset="100%"
              className="[stop-color:oklch(var(--primary))]"
              stopOpacity="0.6"
            />
          </linearGradient>
          <linearGradient
            id="logix-gradient-2"
            x1="100%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop
              offset="0%"
              className="[stop-color:oklch(var(--primary))]"
              stopOpacity="0.8"
            />
            <stop
              offset="100%"
              className="[stop-color:oklch(var(--primary))]"
            />
          </linearGradient>
        </defs>

        {/* 主体 - 三个互联的六边形节点，代表分布式系统 */}

        {/* 左侧六边形 */}
        <path
          d="M 8 12 L 11 10 L 14 12 L 14 16 L 11 18 L 8 16 Z"
          fill="url(#logix-gradient-1)"
          opacity="0.9"
        />

        {/* 右上六边形 */}
        <path
          d="M 18 8 L 21 6 L 24 8 L 24 12 L 21 14 L 18 12 Z"
          fill="url(#logix-gradient-2)"
        />

        {/* 右下六边形 */}
        <path
          d="M 18 20 L 21 18 L 24 20 L 24 24 L 21 26 L 18 24 Z"
          fill="url(#logix-gradient-1)"
          opacity="0.85"
        />

        {/* 连接线 - 象征日志链路追踪 */}
        <path
          d="M 14 14 L 18 10"
          className="stroke-primary"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M 14 14 L 18 22"
          className="stroke-primary"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* 中心点 - 数据汇聚点 */}
        <circle cx="14" cy="14" r="1.5" className="fill-primary" />
      </svg>

      {/* 文字 - 仅在 showText 为 true 时显示 */}
      {showText && (
        <span
          className="font-bold tracking-tight text-foreground"
          style={{ fontSize: `${size * 0.625}px`, lineHeight: 1 }}
        >
          Logix
        </span>
      )}
    </div>
  );
};
