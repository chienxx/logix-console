import { useState, useEffect, useCallback, useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  ArrowUp,
  Activity,
  Loader2,
  Eye,
  X,
  FileText,
  SlidersHorizontal,
  Database,
} from "lucide-react";
// Card组件已移除，使用扁平化设计
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DateTimeInputPicker } from "@/components/ui/date-time-input-picker";
import { DateRangeQuickSelect } from "@/components/ui/date-range-select";
import { api } from "@/services/api";
import type {
  LogQueryRequest,
  LogRecord,
  PageResult,
  LogRealtimeRequest,
} from "@/types/api";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

// 常量定义
const LOG_LEVELS = ["TRACE", "DEBUG", "INFO", "WARN", "ERROR"] as const;
const PAGE_SIZES = [10, 20, 50, 100] as const;
const ALL_OPTION = "ALL";
const DEFAULT_PAGE_SIZE = 10;
const REALTIME_POLL_INTERVAL = 5000; // 5秒

type Cursor = { dt: number; seq: number };

const initialPageResult: PageResult<LogRecord> = {
  total: 0,
  pageNum: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  data: [],
  hasNext: false,
  totalPages: 0,
};

// 日志级别自定义颜色类
const getLevelColorClass = (level: string) => {
  switch (level) {
    case "ERROR":
      return "border-transparent bg-red-500/10 text-red-700 dark:text-red-400";
    case "WARN":
      return "border-transparent bg-orange-500/10 text-orange-700 dark:text-orange-400";
    case "INFO":
      return "border-transparent bg-blue-500/10 text-blue-700 dark:text-blue-400";
    case "DEBUG":
      return "border-transparent bg-purple-500/10 text-purple-700 dark:text-purple-400";
    case "TRACE":
      return "border-transparent bg-gray-500/10 text-gray-700 dark:text-gray-400";
    default:
      return "";
  }
};

// 截断文本辅助函数
const truncateText = (text: string, maxLength: number = 100) => {
  if (!text) return "—";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

export const LogsPage = () => {
  const [query, setQuery] = useState<LogQueryRequest>({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    orderBy: "event_time DESC",
  });
  const [result, setResult] =
    useState<PageResult<LogRecord>>(initialPageResult);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [apps, setApps] = useState<string[]>([]);
  const [envs, setEnvs] = useState<string[]>([]);
  const [selectedLog, setSelectedLog] = useState<LogRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sorting, setSorting] = useState<"DESC" | "ASC">("DESC");

  const handleViewLog = (log: LogRecord) => {
    setSelectedLog(log);
    setDialogOpen(true);
  };

  const fetchLogs = useCallback(async (criteria: LogQueryRequest) => {
    setLoading(true);
    try {
      const data = await api.queryLogs(criteria);
      setResult(data);
      if (data.data.length > 0) {
        const latest = data.data[0];
        setCursor({ dt: latest.dt, seq: latest.seq });
      } else {
        setCursor(null);
      }
    } catch (error) {
      console.error("查询日志失败:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSortChange = useCallback(() => {
    const newSorting = sorting === "DESC" ? "ASC" : "DESC";
    setSorting(newSorting);
    const newQuery = { ...query, orderBy: `event_time ${newSorting}` };
    setQuery(newQuery);
    fetchLogs(newQuery);
  }, [sorting, query, fetchLogs]);

  // 定义表格列
  const columns = useMemo<ColumnDef<LogRecord>[]>(
    () => [
      {
        id: "actions",
        header: () => <div className="w-8" />,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-primary/10"
            onClick={(e) => {
              e.stopPropagation();
              handleViewLog(row.original);
            }}
            title="查看详情"
          >
            <Eye className="h-4 w-4 text-muted-foreground hover:text-primary" />
          </Button>
        ),
        size: 40,
      },
      {
        accessorKey: "dt",
        header: () => (
          <button
            type="button"
            className="flex items-center gap-1.5 font-medium hover:text-primary transition-colors group"
            onClick={handleSortChange}
          >
            时间
            {sorting === "DESC" ? (
              <ArrowDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
            ) : (
              <ArrowUp className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </button>
        ),
        cell: ({ row }) => (
          <div className="whitespace-nowrap font-mono text-xs">
            {formatTimestamp(row.original.dt)}
          </div>
        ),
        size: 140,
      },
      {
        accessorKey: "level",
        header: "级别",
        cell: ({ row }) => (
          <Badge
            className={cn(
              "text-xs font-semibold whitespace-nowrap",
              getLevelColorClass(row.original.level),
            )}
          >
            {row.original.level}
          </Badge>
        ),
        size: 70,
      },
      {
        accessorKey: "appName",
        header: "应用",
        cell: ({ row }) => (
          <div
            className="truncate text-sm font-medium"
            title={row.original.appName}
          >
            {row.original.appName}
          </div>
        ),
        size: 100,
      },
      {
        accessorKey: "env",
        header: "环境",
        cell: ({ row }) => (
          <Badge variant="outline" className="text-xs whitespace-nowrap">
            {row.original.env}
          </Badge>
        ),
        size: 70,
      },
      {
        accessorKey: "serverIp",
        header: "服务器",
        cell: ({ row }) => (
          <div
            className="truncate font-mono text-xs text-muted-foreground"
            title={row.original.serverIp}
          >
            {row.original.serverIp}
          </div>
        ),
        size: 120,
      },
      {
        accessorKey: "traceId",
        header: "Trace ID",
        cell: ({ row }) => (
          <div
            className="truncate font-mono text-xs text-muted-foreground"
            title={row.original.traceId}
          >
            {row.original.traceId}
          </div>
        ),
        size: 120,
      },
      {
        accessorKey: "className",
        header: "类名",
        cell: ({ row }) => (
          <div
            className="truncate font-mono text-xs text-muted-foreground"
            title={row.original.className ?? ""}
          >
            {truncateText(row.original.className ?? "—", 30)}
          </div>
        ),
        size: 180,
      },
      {
        accessorKey: "method",
        header: "方法名",
        cell: ({ row }) => (
          <div
            className="truncate font-mono text-xs text-muted-foreground"
            title={row.original.method ?? ""}
          >
            {truncateText(row.original.method ?? "—", 20)}
          </div>
        ),
        size: 120,
      },
      {
        accessorKey: "content",
        header: "日志内容",
        cell: ({ row }) => (
          <div
            className="max-w-[400px] truncate text-sm"
            title={row.original.content}
          >
            {truncateText(row.original.content, 100)}
          </div>
        ),
        minSize: 250,
      },
    ],
    [sorting, handleSortChange],
  );

  const handleSearch = async () => {
    await fetchLogs({ ...query, pageNum: 1 });
    setQuery((prev) => ({ ...prev, pageNum: 1 }));
  };

  const handlePageChange = (page: number) => {
    const nextPage = Math.max(1, page);
    setQuery((prev) => ({ ...prev, pageNum: nextPage }));
    fetchLogs({ ...query, pageNum: nextPage });
  };

  const handlePageSizeChange = (size: number) => {
    setQuery((prev) => ({ ...prev, pageSize: size, pageNum: 1 }));
    fetchLogs({ ...query, pageSize: size, pageNum: 1 });
  };

  useEffect(() => {
    fetchLogs(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [appsResult, envsResult] = await Promise.all([
          api.getApplications(),
          api.getEnvironments(),
        ]);
        setApps(appsResult);
        setEnvs(envsResult);
      } catch (error) {
        console.error("拉取应用/环境列表失败:", error);
      }
    };
    bootstrap();
  }, []);

  useEffect(() => {
    if (!autoRefresh) {
      return;
    }

    const timer = setInterval(async () => {
      if (!cursor) {
        return;
      }

      const { pageSize, ...filters } = query;
      const payload: LogRealtimeRequest = {
        ...filters,
        cursorDt: cursor.dt,
        cursorSeq: cursor.seq,
        limit: pageSize ?? DEFAULT_PAGE_SIZE,
      };

      try {
        const newest = await api.pollLogs(payload);
        if (newest.length === 0) {
          return;
        }

        setResult((prev) => {
          const updatedData = [...newest.reverse(), ...prev.data];
          const pageSizeVal =
            prev.pageSize ?? payload.limit ?? DEFAULT_PAGE_SIZE;
          const trimmed = updatedData.slice(0, pageSizeVal);
          const total = (prev.total ?? 0) + newest.length;
          const totalPages = Math.max(
            prev.totalPages ?? 1,
            Math.ceil(total / pageSizeVal),
          );

          return {
            ...prev,
            data: trimmed,
            total,
            totalPages,
            hasNext: (prev.pageNum ?? 1) < totalPages,
          };
        });

        const latest = newest[newest.length - 1];
        setCursor({ dt: latest.dt, seq: latest.seq });
      } catch (error) {
        console.error("实时拉取日志失败:", error);
      }
    }, REALTIME_POLL_INTERVAL);

    return () => clearInterval(timer);
  }, [autoRefresh, cursor, query]);

  const resetFilters = () => {
    const defaults: LogQueryRequest = {
      pageNum: 1,
      pageSize: query.pageSize,
      orderBy: "event_time DESC",
    };
    setQuery(defaults);
    setSorting("DESC");
    fetchLogs(defaults);
  };

  const realtimeEnabled = autoRefresh && !loading;
  const levelValue = query.level ?? ALL_OPTION;
  const pageSizeValue = String(query.pageSize ?? DEFAULT_PAGE_SIZE);
  const totalLabel = result.total.toLocaleString();
  const hasData = result.data.length > 0;

  return (
    <div className="space-y-6">
      {/* 顶部信息区域 - 扁平化设计 */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* 左侧: 页面标题 */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white dark:from-slate-800 dark:to-slate-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">日志中心</h1>
            <p className="text-sm text-muted-foreground">
              轻松组合多维筛选与实时刷新，快速锁定关键日志
            </p>
          </div>
        </div>

        {/* 右侧: 统计信息与控制 - 现代简洁设计 */}
        <div className="flex items-center gap-2">
          {/* 总量统计 - 紧凑型 */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Database className="h-4 w-4" />
            <span className="text-sm font-medium transition-colors text-muted-foreground">
              日志数量
            </span>
            <span className="font-mono text-base font-semibold text-primary tabular-nums">
              {totalLabel}
            </span>
            <span className="text-sm font-medium transition-colors text-muted-foreground">
              条
            </span>
          </div>

          {/* 分隔线 */}
          <div className="h-4 w-px bg-border" />

          {/* 实时监控开关 - 简洁设计 */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div
                className={cn(
                  "h-2 w-2 rounded-full transition-colors",
                  realtimeEnabled
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-muted-foreground/30",
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  realtimeEnabled
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground",
                )}
              >
                实时监控
              </span>
            </div>
            <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
          </div>
        </div>
      </div>

      {/* 筛选条件区域 - 简洁设计 */}
      <div className="space-y-4 rounded-lg border border-border/60 bg-card/50 p-6 overflow-visible">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="font-medium">筛选</span>
        </div>

        {/* 基础筛选 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 关键字搜索 */}
          <div>
            <Label className="mb-2 block text-sm font-medium">关键字</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="搜索日志内容..."
                value={query.keyword ?? ""}
                onChange={(e) =>
                  setQuery((prev) => ({
                    ...prev,
                    keyword: e.target.value || undefined,
                  }))
                }
              />
            </div>
          </div>

          {/* 应用 */}
          <div>
            <Label className="mb-2 block text-sm font-medium">应用</Label>
            <Select
              value={query.appName ?? ALL_OPTION}
              onValueChange={(value) =>
                setQuery((prev) => ({
                  ...prev,
                  appName: value === ALL_OPTION ? undefined : value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>全部应用</SelectItem>
                {apps.map((app) => (
                  <SelectItem key={app} value={app}>
                    {app}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 环境 */}
          <div>
            <Label className="mb-2 block text-sm font-medium">环境</Label>
            <Select
              value={query.env ?? ALL_OPTION}
              onValueChange={(value) =>
                setQuery((prev) => ({
                  ...prev,
                  env: value === ALL_OPTION ? undefined : value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>全部环境</SelectItem>
                {envs.map((env) => (
                  <SelectItem key={env} value={env}>
                    {env}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 日志级别 */}
          <div>
            <Label className="mb-2 block text-sm font-medium">日志级别</Label>
            <Select
              value={levelValue}
              onValueChange={(value) =>
                setQuery((prev) => ({
                  ...prev,
                  level: value === ALL_OPTION ? undefined : value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>全部级别</SelectItem>
                {LOG_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label className="mb-2 block text-sm font-medium">类名</Label>
            <Input
              className="font-mono text-xs"
              placeholder="请输入类名"
              value={query.className ?? ""}
              onChange={(e) =>
                setQuery((prev) => ({
                  ...prev,
                  className: e.target.value || undefined,
                }))
              }
            />
          </div>

          <div>
            <Label className="mb-2 block text-sm font-medium">方法名</Label>
            <Input
              placeholder="请输入方法名"
              value={query.method ?? ""}
              onChange={(e) =>
                setQuery((prev) => ({
                  ...prev,
                  method: e.target.value || undefined,
                }))
              }
            />
          </div>

          {/* 时间范围快捷选择 */}
          <div className="space-y-2 sm:col-span-2 lg:col-span-2">
            <Label className="block text-sm font-medium">时间范围</Label>
            <DateRangeQuickSelect
              onSelect={(range) => {
                setQuery((prev) => ({
                  ...prev,
                  startTime: range.start.getTime(),
                  endTime: range.end.getTime(),
                }));
              }}
            />
          </div>
        </div>

        {/* 高级筛选 - 平铺布局 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label className="mb-2 block text-sm font-medium">Trace ID</Label>
            <Input
              className="font-mono text-xs"
              placeholder="请输入 Trace ID"
              value={query.traceId ?? ""}
              onChange={(e) =>
                setQuery((prev) => ({
                  ...prev,
                  traceId: e.target.value || undefined,
                }))
              }
            />
          </div>

          <div>
            <Label className="mb-2 block text-sm font-medium">服务器 IP</Label>
            <Input
              placeholder="请输入服务器 IP"
              value={query.serverIp ?? ""}
              onChange={(e) =>
                setQuery((prev) => ({
                  ...prev,
                  serverIp: e.target.value || undefined,
                }))
              }
            />
          </div>

          <div>
            <Label className="mb-2 block text-sm font-medium">开始时间</Label>
            <DateTimeInputPicker
              inputFormat="yyyy-MM-dd HH:mm:ss"
              value={query.startTime ? new Date(query.startTime) : undefined}
              onChange={(date) =>
                setQuery((prev) => ({
                  ...prev,
                  startTime: date ? date.getTime() : undefined,
                }))
              }
              clearable
              timePicker={{ hour: true, minute: true, second: true }}
            />
          </div>

          <div>
            <Label className="mb-2 block text-sm font-medium">结束时间</Label>
            <DateTimeInputPicker
              inputFormat="yyyy-MM-dd HH:mm:ss"
              value={query.endTime ? new Date(query.endTime) : undefined}
              onChange={(date) =>
                setQuery((prev) => ({
                  ...prev,
                  endTime: date ? date.getTime() : undefined,
                }))
              }
              clearable
              timePicker={{ hour: true, minute: true, second: true }}
            />
          </div>
        </div>

        {/* 操作按钮区 */}
        <div className="flex flex-col gap-3 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>每页</span>
            <Select
              value={pageSizeValue}
              onValueChange={(value) => handlePageSizeChange(Number(value))}
            >
              <SelectTrigger className="h-9 w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZES.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span>条</span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={resetFilters} disabled={loading}>
              <X className="mr-2 h-4 w-4" />
              重置
            </Button>
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              查询
            </Button>
          </div>
        </div>
      </div>

      {/* 查询结果区域 - 表格 */}
      <div className="space-y-4">
        {/* 表格容器 */}
        <div className="border border-border rounded-lg overflow-hidden">
          <DataTable columns={columns} data={result.data} />

          {/* 分页控件 */}
          {hasData && (
            <div className="flex flex-col gap-4 border-t border-border bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  显示{" "}
                  {((query.pageNum ?? 1) - 1) *
                    (query.pageSize ?? DEFAULT_PAGE_SIZE) +
                    1}{" "}
                  -{" "}
                  {Math.min(
                    (query.pageNum ?? 1) *
                      (query.pageSize ?? DEFAULT_PAGE_SIZE),
                    result.total,
                  )}{" "}
                  条， 共 {totalLabel} 条
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fetchLogs(query)}
                  disabled={loading}
                  className="gap-1.5 h-8"
                >
                  <RefreshCw
                    className={cn("h-3.5 w-3.5", loading && "animate-spin")}
                  />
                  <span className="text-xs">刷新</span>
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handlePageChange((query.pageNum ?? 1) - 1)}
                  disabled={(query.pageNum ?? 1) === 1 || loading}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[100px] text-center text-sm font-medium">
                  {result.pageNum} / {Math.max(result.totalPages, 1)}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handlePageChange((query.pageNum ?? 1) + 1)}
                  disabled={!result.hasNext || loading}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 日志详情弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="flex max-h-[85vh] max-w-5xl flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Activity className="h-5 w-5 text-primary" />
              日志详情
            </DialogTitle>
            <DialogDescription>查看完整的日志信息和元数据</DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="flex-1 space-y-6 overflow-y-auto pr-2">
              {/* 基本信息 */}
              <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 md:grid-cols-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    时间
                  </p>
                  <p className="font-mono text-sm">
                    {formatTimestamp(selectedLog.dt)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    级别
                  </p>
                  <Badge
                    className={cn(
                      "w-fit text-xs font-semibold",
                      getLevelColorClass(selectedLog.level),
                    )}
                  >
                    {selectedLog.level}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    应用
                  </p>
                  <p className="text-sm font-medium">{selectedLog.appName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    环境
                  </p>
                  <Badge variant="outline" className="w-fit text-xs">
                    {selectedLog.env}
                  </Badge>
                </div>
              </div>

              {/* 服务器信息 */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">服务器信息</h4>
                <div className="grid grid-cols-2 gap-4 rounded-lg border bg-card p-4 md:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      序列号
                    </p>
                    <p className="font-mono text-sm">#{selectedLog.seq}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      服务器 IP
                    </p>
                    <p className="font-mono text-sm">{selectedLog.serverIp}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      线程名称
                    </p>
                    <p className="font-mono text-sm">
                      {selectedLog.threadName ?? "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 代码位置 */}
              {(selectedLog.className || selectedLog.method) && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">代码位置</h4>
                  <div className="grid grid-cols-1 gap-4 rounded-lg border bg-card p-4 md:grid-cols-2">
                    {selectedLog.className && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                          类名
                        </p>
                        <p className="break-all font-mono text-sm">
                          {selectedLog.className}
                        </p>
                      </div>
                    )}
                    {selectedLog.method && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                          方法名
                        </p>
                        <p className="font-mono text-sm">
                          {selectedLog.method}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Trace ID */}
              {selectedLog.traceId && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">链路信息</h4>
                  <div className="rounded-lg border bg-card p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Trace ID
                      </p>
                      <p className="break-all font-mono text-sm text-primary">
                        {selectedLog.traceId}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 日志内容 */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">日志内容</h4>
                <pre className="max-h-[400px] overflow-y-auto whitespace-pre-wrap break-words rounded-lg border bg-muted/50 p-4 font-mono text-sm leading-relaxed">
                  {selectedLog.content}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
