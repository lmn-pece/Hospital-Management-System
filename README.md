# 顾客余额与就诊记录管理系统

## 项目简介

本系统是一个面向实体店铺（美容院、理疗店、诊所等）的顾客管理系统，帮助店长高效管理顾客预存余额和就诊历史，同时允许顾客自助查询个人记录。系统支持多设备实时同步，店长可在电脑、平板、手机等多端操作，数据实时更新；顾客也可通过手机随时查看个人记录。

## 功能特点

### 管理员（店长）功能
- 顾客管理：新增、编辑、禁用/启用顾客，生成唯一顾客编号
- 交易管理：为顾客充值、消费扣款，查看交易流水
- 就诊记录管理：添加详细就诊记录，生成唯一就诊单号
- 统计报表：查看经营概况、消费趋势、顾客消费排行
- 系统设置：数据备份与恢复

### 顾客功能
- 余额查询：查看个人账户当前余额
- 就诊记录查询：查看过往所有就诊记录详情
- 交易流水查询：查看充值/消费明细
- 个人资料管理：查看和修改个人信息

## 技术栈

- 前端：React + TypeScript + React Router
- 状态管理：React Context API
- 样式：原生CSS
- 构建工具：Vite
- 后端：Node.js + Express（Vercel Serverless 适配）
- 数据库：Supabase

## 如何运行

1. 安装前端依赖
   ```bash
   npm install
   ```

2. 启动前端开发服务器
   ```bash
   npm run dev
   ```

3. 启动后端（本地开发）
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. 构建生产版本
   ```bash
   npm run build
   ```

## 登录信息

### 管理员登录
- 账号：admin
- 密码：admin123

说明：生产环境请修改默认管理员口令，并妥善保管环境变量密钥。

## 项目结构

```
├── src/
│   ├── components/
│   │   ├── Login.tsx          # 登录组件
│   │   ├── admin/             # 管理员相关组件
│   │   │   └── AdminDashboard.tsx  # 管理员仪表盘
│   │   └── customer/          # 顾客相关组件
│   │       └── CustomerDashboard.tsx  # 顾客仪表盘
│   ├── App.tsx                # 应用主组件
│   ├── main.tsx               # 应用入口
│   └── index.css              # 全局样式
├── index.html                 # HTML模板
├── backend/                   # Express 后端（可部署到 Vercel）
├── package.json               # 项目配置
├── tsconfig.json              # TypeScript配置
└── vite.config.ts             # Vite配置
```

## 部署到 Vercel

见 [DEPLOYMENT.md](file:///e:/Hospital-Management-System/DEPLOYMENT.md)。

## 后续扩展

- 进一步强化权限与审计
- 添加短信验证码登录
- 实现微信小程序版
- 增加会员等级与积分体系
- 添加线上预约功能
