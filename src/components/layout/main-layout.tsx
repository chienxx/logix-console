import { type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, FileText, GitBranch } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { MainAnimation } from "@/components/ui/main-animation";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { username } = useAuth();

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.error("登出失败:", err);
    } finally {
      navigate("/login");
    }
  };

  const navItems = [
    {
      path: "/logs",
      label: "日志中心",
      icon: FileText,
    },
    {
      path: "/trace",
      label: "链路追踪",
      icon: GitBranch,
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-slate-950 dark:via-blue-950/30 dark:to-slate-900">
      <MainAnimation variant="grid" />

      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center gap-6 px-4 lg:px-6">
          {/* Logo 区域 */}
          <Link
            to="/logs"
            className="flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <Logo size={28} showText label="Logix Logo" />
          </Link>

          {/* 导航菜单 */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "group inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      isActive ? "" : "group-hover:scale-110",
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* 右侧用户区域 */}
          <div className="ml-auto flex items-center gap-3">
            {/* 用户信息 */}
            <div className="hidden items-center gap-2.5 rounded-md bg-secondary px-3 py-1.5 md:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {username?.charAt(0).toUpperCase() ?? "U"}
              </div>
              <span className="text-sm font-medium text-foreground">
                {username}
              </span>
            </div>

            {/* 退出按钮 */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              aria-label="退出登录"
              className="hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="relative z-10 flex-1">
        <div className="container mx-auto w-full px-4 py-6 lg:px-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
};
