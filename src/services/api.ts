import axios, { type AxiosInstance } from "axios";
import type {
  LoginRequest,
  LoginResponse,
  LogQueryRequest,
  LogRealtimeRequest,
  LogRecord,
  PageResult,
  TraceQueryRequest,
  TraceNode,
} from "@/types/api";

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: "/api",
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true, // 允许携带 Cookie
    });

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response.data,
      (error) => {
        if (error.response?.status === 401) {
          const requestUrl = error.config?.url ?? "";
          const isLoginRequest = requestUrl.includes("/auth/login");

          if (!isLoginRequest && window.location.pathname !== "/login") {
            window.location.href = "/login";
            return Promise.reject(error);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  // Auth APIs
  async login(data: LoginRequest): Promise<LoginResponse> {
    return this.client.post<never, LoginResponse>("/auth/login", data);
  }

  async logout(): Promise<LoginResponse> {
    return this.client.post<never, LoginResponse>("/auth/logout");
  }

  async getCurrentUser(): Promise<LoginResponse> {
    return this.client.get<never, LoginResponse>("/auth/me");
  }

  // Log APIs
  async queryLogs(data: LogQueryRequest): Promise<PageResult<LogRecord>> {
    return this.client.post<never, PageResult<LogRecord>>("/logs/query", data);
  }

  async getApplications(): Promise<string[]> {
    return this.client.get<unknown, string[]>("/logs/apps");
  }

  async getEnvironments(): Promise<string[]> {
    return this.client.get<unknown, string[]>("/logs/envs");
  }

  async pollLogs(data: LogRealtimeRequest): Promise<LogRecord[]> {
    return this.client.post<never, LogRecord[]>("/logs/poll", data);
  }

  // Trace APIs
  async queryTrace(data: TraceQueryRequest): Promise<TraceNode[]> {
    return this.client.post<never, TraceNode[]>("/trace/query", data);
  }
}

export const api = new ApiService();
