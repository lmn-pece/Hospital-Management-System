# Vercel 部署（适配 GitHub）

## 推荐架构（两个 Vercel Project）

- 前端：仓库根目录（Vite 静态站点）
- 后端：`backend/`（Express 作为 Vercel Serverless Functions）
- 数据库：Supabase

这样做的好处是：前后端各自独立配置 Root Directory 与环境变量，最稳定，也最容易在 Vercel 控制台手动部署。

## 前端项目（Root Directory = `/`）

- Framework Preset：`Vite`
- Build Command：`npm run build`
- Output Directory：`dist`
- Environment Variables（Production / Preview 都建议配置）：
  - `VITE_API_BASE_URL=https://<你的后端域名>/api`

说明：前端通过 [api.ts](file:///e:/Hospital-Management-System/src/services/api.ts) 读取 `VITE_API_BASE_URL` 连接后端；本地开发会回退到 `http://localhost:3001/api`。

## 后端项目（Root Directory = `backend/`）

- Framework Preset：`Other`
- Install Command：`npm install`
- Build Command：留空（或默认）
- 入口：`backend/api/[...all].js` 会把 Express `app` 导出为 Serverless handler

Environment Variables（Production / Preview 都建议配置）：
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `ALLOWED_ORIGINS=https://<你的前端域名>`
- `ALLOW_CUSTOMER_SELF_REGISTER=false`

说明：后端跨域白名单与 serverless 适配在 [backend/app.js](file:///e:/Hospital-Management-System/backend/app.js)。

## 在 Vercel 控制台手动部署（从 GitHub）

1. 把仓库推送到 GitHub（确保 `.env` / `backend/.env` 不在仓库里）
2. 在 Vercel 新建 Project（前端）：
   - 选择 GitHub 仓库
   - Root Directory 选 `/`
   - 配好 `VITE_API_BASE_URL`
   - Deploy
3. 在 Vercel 再新建一个 Project（后端）：
   - 选择同一个 GitHub 仓库
   - Root Directory 选 `backend/`
   - 配好 Supabase/JWT/CORS 等环境变量
   - Deploy
4. 将后端域名回填到前端的 `VITE_API_BASE_URL` 并触发一次重新部署（或修改环境变量后 Vercel 会自动重建）

## 重要提示

- Vercel 默认会自动提供 `*.vercel.app` 域名与 SSL。
- 自定义域名需要在 Vercel Project 里添加域名，并按提示配置 DNS。
- 如果该仓库曾包含明文密钥（`.env`），上线前建议轮换 Supabase `SERVICE_ROLE_KEY` 与 `JWT_SECRET`。
