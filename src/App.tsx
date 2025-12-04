import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/main-layout";
import { storage } from "@/lib/storage";
import { Logo } from "@/components/ui/logo";

const LoginPage = lazy(async () => {
  const module = await import("@/pages/login/LoginPage");
  return { default: module.LoginPage };
});

const LogsPage = lazy(async () => {
  const module = await import("@/pages/logs/LogsPage");
  return { default: module.LogsPage };
});

const TracePage = lazy(async () => {
  const module = await import("@/pages/trace/TracePage");
  return { default: module.TracePage };
});

/**
 * 路由守卫 - 基于 localStorage 的轻量级检查
 *
 * 设计原则：
 * - 只检查 localStorage 中是否有 username（UI 级别的保护）
 * - 不调用 API 验证（避免额外的网络请求）
 * - 真正的安全验证在后端拦截器
 * - 如果 session 已过期，业务请求会返回 401 并自动跳转登录页
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const username = storage.getUsername();

  if (!username) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const PageSkeleton = () => (
  <div className="flex h-screen flex-col items-center justify-center space-y-4 bg-background">
    <Logo size={64} showText={false} className="animate-pulse" />
    <p className="text-sm text-muted-foreground">正在加载...</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/logs"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LogsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/trace"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <TracePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/logs" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
