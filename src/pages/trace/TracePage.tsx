import { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Loader2,
  GitBranch,
  Clock,
  Server,
  Maximize2,
  Minimize2,
  ListTree,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { api } from "@/services/api";
import type { TraceNode } from "@/types/api";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

// 服务颜色映射（为不同服务分配不同颜色）
const SERVICE_COLORS = [
  {
    bg: "bg-indigo-500",
    light: "bg-indigo-100",
    text: "text-indigo-700",
    border: "border-indigo-300",
  },
  {
    bg: "bg-emerald-500",
    light: "bg-emerald-100",
    text: "text-emerald-700",
    border: "border-emerald-300",
  },
  {
    bg: "bg-violet-500",
    light: "bg-violet-100",
    text: "text-violet-700",
    border: "border-violet-300",
  },
  {
    bg: "bg-amber-500",
    light: "bg-amber-100",
    text: "text-amber-700",
    border: "border-amber-300",
  },
  {
    bg: "bg-rose-500",
    light: "bg-rose-100",
    text: "text-rose-700",
    border: "border-rose-300",
  },
  {
    bg: "bg-cyan-500",
    light: "bg-cyan-100",
    text: "text-cyan-700",
    border: "border-cyan-300",
  },
];

// 根据耗时获取状态和颜色
const getDurationStatus = (duration: number | null | undefined) => {
  if (duration == null)
    return { label: "同步中", color: "text-gray-500", barColor: "bg-gray-400" };
  if (duration < 500)
    return {
      label: "快速",
      color: "text-emerald-600",
      barColor: "bg-emerald-500",
    };
  if (duration < 2000)
    return { label: "正常", color: "text-slate-600", barColor: "bg-slate-400" };
  if (duration < 5000)
    return { label: "较慢", color: "text-amber-600", barColor: "bg-amber-500" };
  return { label: "缓慢", color: "text-red-600", barColor: "bg-red-500" };
};

// 收集所有节点 ID
const collectAllIds = (items: TraceNode[]): Set<string> => {
  const collect = new Set<string>();
  const walk = (nodes: TraceNode[]) => {
    nodes.forEach((node) => {
      collect.add(`${node.signature}-${node.startTime}`);
      if (node.children?.length) walk(node.children);
    });
  };
  walk(items);
  return collect;
};

// 统计信息计算
const calculateStats = (nodes: TraceNode[]) => {
  let count = 0;
  let minStart = Number.POSITIVE_INFINITY;
  let maxEnd = 0;
  const apps = new Set<string>();
  const appColorMap = new Map<string, (typeof SERVICE_COLORS)[0]>();

  const walk = (items: TraceNode[]) => {
    items.forEach((node) => {
      count += 1;
      if (node.startTime) minStart = Math.min(minStart, node.startTime);
      if (node.endTime) maxEnd = Math.max(maxEnd, node.endTime);
      if (node.appName) {
        if (!appColorMap.has(node.appName)) {
          appColorMap.set(
            node.appName,
            SERVICE_COLORS[apps.size % SERVICE_COLORS.length],
          );
        }
        apps.add(node.appName);
      }
      if (node.children?.length) walk(node.children);
    });
  };
  walk(nodes);

  if (!Number.isFinite(minStart)) minStart = 0;
  const totalSpan = Math.max(maxEnd - minStart, 1);

  return {
    nodeCount: count,
    minStartTime: minStart,
    maxEndTime: maxEnd,
    totalSpan,
    appNames: apps,
    appColorMap,
  };
};

// 格式化时间戳为相对时间
const formatRelativeTime = (timestamp: number, baseTime: number): string => {
  const diff = timestamp - baseTime;
  if (diff < 1000) return `+${diff}ms`;
  return `+${(diff / 1000).toFixed(2)}s`;
};

// 提取简短方法名
const getShortMethodName = (signature: string): string => {
  const match = signature.match(
    /(?:[\w.]+\s+)?(?:[\w.]+\.)?(\w+)\.(\w+)\([^)]*\)/,
  );
  if (match) {
    return `${match[1]}.${match[2]}()`;
  }
  return signature
    .replace(/^.*\.(\w+\.\w+)\(.*$/, "$1()")
    .replace(/^.*\s+/, "");
};

export const TracePage = () => {
  const [traceId, setTraceId] = useState("");
  const [nodes, setNodes] = useState<TraceNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<TraceNode | null>(null);

  const handleSearch = async () => {
    if (!traceId.trim()) {
      setError("请输入 TraceId");
      setNodes([]);
      return;
    }
    setError("");
    setLoading(true);
    setSelectedNode(null);
    try {
      const data = await api.queryTrace({ traceId: traceId.trim() });
      setNodes(data);
      setExpandedNodes(collectAllIds(data));
    } catch {
      setError("查询失败，请检查 TraceId 是否正确");
      setNodes([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const expandAll = () => setExpandedNodes(collectAllIds(nodes));
  const collapseAll = () => setExpandedNodes(new Set());

  const hasNodes = nodes.length > 0;
  const stats = useMemo(() => calculateStats(nodes), [nodes]);

  // 渲染时间刻度
  const renderTimeScale = () => {
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    return (
      <div className="flex justify-between text-[10px] text-muted-foreground font-mono px-1 h-full items-center">
        {ticks.map((tick) => (
          <span key={tick}>{formatDuration(stats.totalSpan * tick)}</span>
        ))}
      </div>
    );
  };

  // 渲染单个 Span 行
  const renderSpan = (
    node: TraceNode,
    depth: number = 0,
  ): React.ReactElement[] => {
    const nodeId = `${node.signature}-${node.startTime}`;
    const hasChildren = node.children?.length > 0;
    const isExpanded = expandedNodes.has(nodeId);
    const isSelected =
      selectedNode?.signature === node.signature &&
      selectedNode?.startTime === node.startTime;
    const serviceColor =
      stats.appColorMap.get(node.appName) || SERVICE_COLORS[0];
    const durationStatus = getDurationStatus(node.duration);

    // 计算时间轴位置
    const offsetPercent =
      stats.totalSpan > 0
        ? ((node.startTime - stats.minStartTime) / stats.totalSpan) * 100
        : 0;
    const widthPercent =
      stats.totalSpan > 0 && node.duration
        ? (node.duration / stats.totalSpan) * 100
        : 0.5;

    const rows: React.ReactElement[] = [];

    rows.push(
      <div
        key={nodeId}
        className={cn(
          "group grid grid-cols-[280px_1fr] border-b border-border/50 transition-colors cursor-pointer",
          isSelected ? "bg-primary/5" : "hover:bg-muted/50",
        )}
        onClick={() => setSelectedNode(isSelected ? null : node)}
      >
        {/* 左侧：服务和方法信息 */}
        <div
          className="flex items-center gap-1.5 py-2 pr-3 border-r border-border/50"
          style={{ paddingLeft: `${8 + depth * 16}px` }}
        >
          {/* 展开/折叠 */}
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(nodeId);
              }}
              className="flex-shrink-0 p-0.5 rounded hover:bg-muted"
            >
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </button>
          ) : (
            <span className="w-4.5" />
          )}

          {/* 服务颜色指示器 */}
          <span
            className={cn(
              "flex-shrink-0 w-1 h-4 rounded-full",
              serviceColor.bg,
            )}
          />

          {/* 方法名 */}
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="flex-1 truncate text-[13px] font-medium text-foreground/90">
                  {getShortMethodName(node.signature)}
                </span>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-md">
                <p className="font-mono text-xs break-all">{node.signature}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* 服务标签 */}
          <Badge
            variant="outline"
            className={cn(
              "flex-shrink-0 text-[10px] px-1.5 py-0 h-4 font-normal",
              serviceColor.light,
              serviceColor.text,
              serviceColor.border,
            )}
          >
            {node.appName}
          </Badge>
        </div>

        {/* 右侧：时间轴 */}
        <div className="relative py-2 px-2">
          {/* 背景网格线 */}
          <div className="absolute inset-0 flex">
            {[0.25, 0.5, 0.75].map((pos) => (
              <div
                key={pos}
                className="absolute top-0 bottom-0 w-px bg-border/30"
                style={{ left: `${pos * 100}%` }}
              />
            ))}
          </div>

          {/* 时间条 - 使用耗时颜色区分 */}
          <div
            className={cn(
              "relative h-5 rounded-sm flex items-center transition-all shadow-sm",
              durationStatus.barColor,
            )}
            style={{
              marginLeft: `${Math.min(offsetPercent, 98)}%`,
              width: `${Math.max(Math.min(widthPercent, 100 - offsetPercent), 0.5)}%`,
              minWidth: "4px",
            }}
          >
            {/* 耗时标签 */}
            {widthPercent > 8 && (
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-medium text-white">
                {formatDuration(node.duration)}
              </span>
            )}
          </div>

          {/* 悬停显示耗时（条太窄时） */}
          {widthPercent <= 8 && (
            <span
              className={cn(
                "absolute top-1/2 -translate-y-1/2 text-[10px] font-mono whitespace-nowrap",
                durationStatus.color,
              )}
              style={{
                left: `calc(${Math.min(offsetPercent + widthPercent, 98)}% + 6px)`,
              }}
            >
              {formatDuration(node.duration)}
            </span>
          )}
        </div>
      </div>,
    );

    // 递归渲染子节点
    if (hasChildren && isExpanded) {
      node.children.forEach((child) => {
        rows.push(...renderSpan(child, depth + 1));
      });
    }

    return rows;
  };

  return (
    <div className="space-y-6">
      {/* 顶部信息区域 */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* 左侧: 页面标题 */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white dark:from-slate-800 dark:to-slate-700">
            <GitBranch className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">链路追踪</h1>
            <p className="text-sm text-muted-foreground">
              可视化分析服务调用链路，快速定位性能瓶颈
            </p>
          </div>
        </div>

        {/* 右侧: 统计信息 - 仅在有数据时显示 */}
        {hasNodes && !loading && (
          <div className="flex items-center gap-2">
            {/* 节点数 */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <ListTree className="h-4 w-4" />
              <span className="text-sm font-medium">节点</span>
              <span className="font-mono text-base font-semibold text-primary tabular-nums">
                {stats.nodeCount}
              </span>
            </div>

            <div className="h-4 w-px bg-border" />

            {/* 服务数量 */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Server className="h-4 w-4" />
              <span className="text-sm font-medium">服务</span>
              <span className="font-mono text-base font-semibold text-primary tabular-nums">
                {stats.appNames.size}
              </span>
            </div>

            <div className="h-4 w-px bg-border" />

            {/* 总耗时 */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">总耗时</span>
              <span className="font-mono text-base font-semibold text-primary tabular-nums">
                {formatDuration(stats.totalSpan)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 搜索区域 */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-lg">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="请输入 TraceId"
            value={traceId}
            onChange={(e) => setTraceId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9 font-mono text-sm"
          />
        </div>
        <Button onClick={handleSearch} disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Search className="mr-2 h-4 w-4" />
          )}
          查询
        </Button>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 加载状态 */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* 结果区域 */}
      {hasNodes && !loading && (
        <div className="space-y-4">
          {/* 服务图例与耗时图例 */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* 服务图例 */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-muted-foreground">服务：</span>
              {Array.from(stats.appNames).map((app) => {
                const color = stats.appColorMap.get(app) || SERVICE_COLORS[0];
                return (
                  <span key={app} className="flex items-center gap-1.5">
                    <span
                      className={cn("w-2.5 h-2.5 rounded-full", color.bg)}
                    />
                    <span className="text-foreground/80">{app}</span>
                  </span>
                );
              })}
            </div>

            {/* 耗时图例 */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-muted-foreground">耗时：</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-foreground/80">&lt;500ms</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span className="text-foreground/80">500ms-2s</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-foreground/80">2s-5s</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-foreground/80">&gt;5s</span>
              </span>
            </div>
          </div>

          {/* 调用链面板 */}
          <div className="rounded-lg border bg-card overflow-hidden">
            {/* 工具栏 */}
            <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">调用链路</span>
                <span className="text-xs text-muted-foreground font-mono">
                  {traceId}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={expandAll}
                >
                  <Maximize2 className="mr-1 h-3 w-3" />
                  展开全部
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={collapseAll}
                >
                  <Minimize2 className="mr-1 h-3 w-3" />
                  折叠全部
                </Button>
              </div>
            </div>

            {/* 表头 */}
            <div className="grid grid-cols-[280px_1fr] border-b bg-muted/20">
              <div className="py-2 px-3 text-xs font-medium text-muted-foreground border-r border-border/50 flex items-center">
                服务 / 方法
              </div>
              <div className="py-2 px-2">{renderTimeScale()}</div>
            </div>

            {/* Span 列表 */}
            <div className="max-h-[500px] overflow-y-auto">
              {nodes.map((node) => renderSpan(node))}
            </div>
          </div>

          {/* 选中节点详情 */}
          {selectedNode && (
            <div className="rounded-lg border bg-card overflow-hidden">
              <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2">
                <span className="text-sm font-medium">Span 详情</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={() => setSelectedNode(null)}
                >
                  <span className="sr-only">关闭</span>×
                </Button>
              </div>
              <div className="p-4">
                {/* 方法签名 */}
                <p className="font-mono text-sm break-all bg-muted/50 rounded px-3 py-2 mb-4">
                  {selectedNode.signature}
                </p>

                {/* 详细信息网格 - 充分利用宽度 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">耗时</p>
                    <p
                      className={cn(
                        "text-sm font-bold tabular-nums",
                        getDurationStatus(selectedNode.duration).color,
                      )}
                    >
                      {formatDuration(selectedNode.duration)}
                      <span className="ml-1 text-xs font-normal">
                        ({getDurationStatus(selectedNode.duration).label})
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">服务</p>
                    <p className="text-sm font-medium">
                      {selectedNode.appName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      服务器 IP
                    </p>
                    <p className="text-sm font-mono">{selectedNode.serverIp}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      开始时间
                    </p>
                    <p className="text-sm font-mono">
                      {formatRelativeTime(
                        selectedNode.startTime,
                        stats.minStartTime,
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      结束时间
                    </p>
                    <p className="text-sm font-mono">
                      {selectedNode.endTime
                        ? formatRelativeTime(
                            selectedNode.endTime,
                            stats.minStartTime,
                          )
                        : "同步中..."}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      绝对时间
                    </p>
                    <p className="text-sm font-mono">
                      {new Date(selectedNode.startTime).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 空状态 */}
      {!hasNodes && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <GitBranch className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground">输入 TraceId 查询调用链路</p>
        </div>
      )}
    </div>
  );
};
