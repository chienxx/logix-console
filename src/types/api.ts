// API Request & Response Types

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  username?: string;
  message?: string;
}

export interface LogQueryRequest {
  appName?: string;
  env?: string;
  level?: string;
  traceId?: string;
  className?: string;
  method?: string;
  keyword?: string;
  serverIp?: string;
  startTime?: number;
  endTime?: number;
  pageNum?: number;
  pageSize?: number;
  orderBy?: string;
}

export interface LogRealtimeRequest {
  appName?: string;
  env?: string;
  level?: string;
  traceId?: string;
  keyword?: string;
  serverIp?: string;
  startTime?: number;
  endTime?: number;
  cursorDt?: number;
  cursorSeq?: number;
  limit?: number;
}

export interface LogRecord {
  dt: number;
  seq: number;
  appName: string;
  env: string;
  serverIp: string;
  level: string;
  content: string;
  traceId?: string;
  className?: string;
  method?: string;
  threadName?: string;
}

export interface PageResult<T> {
  total: number;
  pageNum: number;
  pageSize: number;
  data: T[];
  hasNext: boolean;
  totalPages: number;
}

export interface TraceQueryRequest {
  traceId: string;
  appName?: string;
  startTime?: number;
  endTime?: number;
}

export interface TraceNode {
  traceId: string;
  signature: string;
  depth: number;
  startTime: number;
  endTime: number;
  duration: number;
  appName: string;
  serverIp: string;
  children: TraceNode[];
}

export type LogLevel = "TRACE" | "DEBUG" | "INFO" | "WARN" | "ERROR";
