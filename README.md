# Fzshuai-Weblog 后台管理系统

Fzshuai-Weblog 的管理端前端，基于 Vue 3 + TypeScript + Element Plus + Vite 构建。

## 开发

```bash
# 安装依赖
npm install --legacy-peer-deps

# 启动开发服务（默认 http://localhost:80）
npm run dev
```

开发环境通过 `/dev-api` 代理到本地后端 `http://localhost:8080`。

## 构建

```bash
# 生产构建
npm run build:prod
```

构建产物位于 `dist/`。

## 技术栈

- Vue 3 / TypeScript / Vite
- Element Plus / UnoCSS
- Pinia / Vue Router
- Sa-Token 认证与按钮权限

## 开源协议

本项目基于 [RuoYi-Vue-Plus](https://gitee.com/dromara/RuoYi-Vue-Plus) 的 plus-ui（MIT License）构建，保留其开源协议与版权声明。
