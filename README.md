<div align="center">

# 🎨 Logix Web Console

**分布式日志系统可视化管理平台**

[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)

[功能特性](#-功能特性) • [技术栈](#-技术栈) • [快速开始](#-快速开始) • [项目结构](#-项目结构) • [部署指南](#-部署指南) • [开发规范](#-开发规范)

</div>

---

## ✨ 功能特性

<table>
<tr>
<td width="33%">

### 🔍 日志查询

- 多维度筛选（应用/环境/级别）
- 关键词全文检索
- 时间范围选择
- 分页与实时滚动

</td>
<td width="33%">

### 🔗 链路追踪

- TraceId 调用链查询
- 方法调用树可视化
- 时间线对齐展示
- 调用深度层级标注

</td>
<td width="34%">

### 🛡️ 认证授权

- 会话管理
- Token 自动续期
- 请求拦截与重定向

</td>
</tr>
</table>

---

## 🛠️ 技术栈

| 类别     | 技术选型       | 版本 | 说明             |
| :------- | :------------- | :--: | :--------------- |
| **框架** | React          |  19  | UI 渲染引擎      |
| **语言** | TypeScript     | 5.9  | 类型安全         |
| **构建** | Vite           |  7   | 极速构建工具     |
| **样式** | Tailwind CSS   |  4   | 原子化 CSS       |
| **组件** | Radix UI       |  -   | 无障碍 UI 组件库 |
| **表格** | TanStack Table |  8   | 高性能数据表格   |
| **路由** | React Router   |  7   | 客户端路由       |
| **请求** | Axios          | 1.12 | HTTP 客户端      |

---

## 🚀 快速开始

### 📋 环境要求

- **Node.js**: 18.x / 20.x / 22.x
- **包管理器**: Yarn 4+ (推荐) / npm / pnpm

### 📦 安装依赖

```bash
# 使用 Yarn (项目配置)
yarn install

# 或使用 npm
npm install
```

### 💻 本地开发

```bash
# 启动开发服务器 (http://localhost:3000)
yarn dev

# 类型检查
yarn tsc

# 代码检查
yarn lint
```

### 🏗️ 生产构建

```bash
# 构建静态资源
yarn build

# 本地预览构建结果
yarn preview
```

构建产物输出至 `dist/` 目录。

---

## 📁 项目结构

```
logix-front/
├── public/                  # 静态资源
│   └── favicon.svg
│
├── src/
│   ├── assets/              # 图片/字体等资源
│   ├── components/          # 通用组件
│   │   ├── ui/              # shadcn/ui 组件库
│   │   └── ...              # 业务组件
│   │
│   ├── pages/               # 页面组件
│   │   ├── login/           # 登录页
│   │   ├── logs/            # 日志查询页
│   │   └── trace/           # 链路追踪页
│   │
│   ├── services/            # API 服务层
│   ├── hooks/               # 自定义 Hooks
│   ├── lib/                 # 工具函数
│   ├── types/               # TypeScript 类型定义
│   ├── App.tsx              # 根组件
│   └── main.tsx             # 应用入口
│
├── vite.config.ts           # Vite 配置
├── tsconfig.json            # TypeScript 配置
└── package.json             # 项目依赖
```

---

## ⚙️ 配置说明

### 🔌 API 代理配置

开发环境下，Vite 自动代理 `/api/*` 请求到后端：

```typescript
// vite.config.ts
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8480',  // 后端地址
      changeOrigin: true,
    },
  },
}
```

生产环境需在 Nginx 配置反向代理（见下方部署章节）。

### 🔐 环境变量

创建 `.env.local` 文件（开发环境）：

```bash
# API 基础路径（可选，默认 /api）
VITE_API_BASE_URL=/api
```

---

## 🚢 部署指南

### 🌐 Nginx 配置示例

```nginx
server {
    listen 80;
    server_name logix.example.com;

    root /var/www/logix-front/dist;
    index index.html;

    # 前端静态资源
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理
    location /api/ {
        proxy_pass http://localhost:8480;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 🐳 Docker 部署

```dockerfile
# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

# 运行阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 📝 开发规范

### 🎨 组件开发

- **UI 组件**：使用 [shadcn/ui](https://ui.shadcn.com/) CLI 安装

  ```bash
  npx shadcn@latest add button
  ```

- **样式约定**：Tailwind CSS 原子类 + `cn()` 工具合并样式

- **类型定义**：所有 API 响应在 `types/` 中定义 interface

### 🛣️ 路由约定

```typescript
// src/App.tsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route path="/logs" element={<LogsPage />} />
  <Route path="/trace" element={<TracePage />} />
</Routes>
```

### 🌐 API 调用

```typescript
// src/services/api.ts
import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

export const queryLogs = (params: LogQueryParams) =>
  apiClient.post("/logs/query", params);
```

---

## ❓ 常见问题

<details>
<summary><b>开发时 API 请求 404？</b></summary>

检查 `vite.config.ts` 中 proxy 配置的 target 是否指向正确的后端地址，确保后端服务已启动。

</details>

<details>
<summary><b>构建后页面空白？</b></summary>

检查 Nginx 配置中 `try_files` 是否包含 `/index.html`，确保 SPA 路由回退正确。

</details>

<details>
<summary><b>如何切换后端地址？</b></summary>

开发环境修改 `vite.config.ts`，生产环境修改 Nginx `proxy_pass` 配置。

</details>

---

## 🔗 相关链接

- **后端仓库**: [logix](https://github.com/chienxx/logix)
- **shadcn/ui 文档**: https://ui.shadcn.com
- **TanStack Table**: https://tanstack.com/table/latest
- **Tailwind CSS**: https://tailwindcss.com

---
