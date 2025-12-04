import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginAnimation } from "@/components/ui/login-animation";
import { api } from "@/services/api";
import { storage } from "@/lib/storage";
import { AlertCircle, Loader2 } from "lucide-react";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!username || !password) {
      setError("请输入用户名和密码");
      return;
    }

    setLoading(true);
    try {
      const response = await api.login({ username, password });

      if (response.message === "登录成功") {
        storage.setUsername(username);
        navigate("/logs");
      } else {
        setError(response.message || "登录失败");
      }
    } catch (err: unknown) {
      const errorMessage =
        isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : "用户名或密码错误";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-gradient-to-b from-muted/40 via-background to-muted/25">
      <LoginAnimation />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-36 left-1/5 h-[26rem] w-[26rem] animate-[pulse_8s_ease-in-out_infinite] rounded-full bg-primary/10 blur-3xl" />
        <div
          className="absolute top-1/3 -right-24 h-[20rem] w-[20rem] animate-[pulse_10s_ease-in-out_infinite] rounded-full bg-accent/10 blur-3xl"
          style={{ animationDelay: "1.6s" }}
        />
        <div
          className="absolute -bottom-44 left-1/3 h-[24rem] w-[24rem] animate-[pulse_12s_ease-in-out_infinite] rounded-full bg-primary/10 blur-3xl"
          style={{ animationDelay: "3.2s" }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,oklch(var(--border)/0.2)_1px,transparent_1px),linear-gradient(to_bottom,oklch(var(--border)/0.2)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="relative z-10 w-full max-w-lg px-6">
        <div className="mb-9 flex flex-col items-center gap-4">
          <Logo size={64} showText label="Logix Logo" />
          <p className="text-xs uppercase tracking-[0.45em] text-muted-foreground">
            Unified Log Observatory
          </p>
        </div>

        <Card className="border-border/60 bg-card/95 backdrop-blur-2xl">
          <CardHeader className="space-y-3 px-8 pt-8 text-center">
            <CardTitle className="text-2xl font-semibold">欢迎回来</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              输入您的凭据以继续
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="username"
                    className="text-sm font-medium text-foreground"
                  >
                    用户名
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="请输入用户名"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    autoFocus
                    disabled={loading}
                    required
                    className="h-11 rounded-lg border-border/40 bg-white/95 text-base text-slate-900 placeholder:text-slate-400 focus-visible:border-primary focus-visible:ring-primary/30"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-foreground"
                  >
                    密码
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="请输入密码"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    disabled={loading}
                    required
                    className="h-11 rounded-lg border-border/40 bg-white/95 text-base text-slate-900 placeholder:text-slate-400 focus-visible:border-primary focus-visible:ring-primary/30"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="h-11 w-full rounded-lg text-base font-medium"
                disabled={loading}
              >
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                {loading ? "登录中..." : "登录"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
