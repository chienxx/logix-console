import { storage } from "@/lib/storage";

/**
 * 认证 Hook - 采用隐式验证方案
 *
 * 设计原则：
 * 1. 前端只从 localStorage 读取 username（用于 UI 展示）
 * 2. 不调用 /api/auth/me 验证（避免不必要的网络请求）
 * 3. 真正的安全验证在后端 SessionAuthInterceptor
 * 4. 所有业务请求（查询日志、链路追踪）都会自动验证 Cookie 中的 session
 * 5. Session 过期时，业务请求返回 401，axios 拦截器自动跳转登录页
 */
export const useAuth = () => {
  const username = storage.getUsername();

  return {
    username,
    isAuthenticated: !!username,
  };
};
