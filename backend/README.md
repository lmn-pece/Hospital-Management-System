# 后端服务 - 顾客余额与就诊记录管理系统

## 项目简介

本后端服务基于Node.js和Express框架，使用Supabase作为云数据库，为顾客余额与就诊记录管理系统提供API接口。

## 功能特性

- **身份认证**：支持管理员登录（顾客自助注册可通过环境变量关闭）
- **顾客管理**：新增、编辑、删除、查询顾客信息
- **交易管理**：充值、消费、查询交易记录
- **就诊记录管理**：新增、编辑、删除、查询就诊记录
- **统计报表**：经营概况、消费趋势、顾客消费排行、医生工作量统计

## 技术栈

- Node.js + Express
- Supabase（云数据库）
- JWT 认证
- bcrypt 密码加密

## 环境要求

- Node.js 14.0 或更高版本
- Supabase 账号

## 安装与配置

1. **安装依赖**
   ```bash
   cd backend
   npm install
   ```

2. **配置环境变量**
   编辑 `.env` 文件，填写以下信息：
   ```env
   # Supabase配置
   SUPABASE_URL=YOUR_SUPABASE_URL
   SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

   # JWT配置
   JWT_SECRET=YOUR_JWT_SECRET

   # 服务器配置
   PORT=3001

   # CORS 配置（生产环境建议只允许前端域名）
   ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app

   # 是否允许顾客自助注册
   ALLOW_CUSTOMER_SELF_REGISTER=false
   ```

3. **初始化数据库**
   ```bash
   node init-db.js
   ```
   这将创建所需的数据库表结构并初始化管理员账号。

4. **启动服务器**
   ```bash
   # 开发模式
   npm run dev
   
   # 生产模式
   npm start
   ```

## API接口

### 认证接口
- `POST /api/auth/login` - 用户登录

### 顾客管理接口
- `GET /api/customers` - 获取顾客列表
- `POST /api/customers` - 新增顾客
- `PUT /api/customers/:id` - 编辑顾客
- `DELETE /api/customers/:id` - 删除顾客（软删除）
- `GET /api/customers/:id` - 获取单个顾客信息

### 交易管理接口
- `GET /api/transactions` - 获取交易记录列表
- `POST /api/transactions/recharge` - 充值
- `POST /api/transactions/consume` - 消费

### 就诊记录接口
- `GET /api/records` - 获取就诊记录列表
- `POST /api/records` - 新增就诊记录
- `PUT /api/records/:id` - 编辑就诊记录
- `DELETE /api/records/:id` - 删除就诊记录
- `GET /api/records/:id` - 获取单个就诊记录

### 统计报表接口
- `GET /api/statistics/overview` - 获取经营概况
- `GET /api/statistics/trend` - 获取消费趋势
- `GET /api/statistics/customer-rank` - 获取顾客消费排行
- `GET /api/statistics/doctor-workload` - 获取医生工作量统计

## 初始管理员账号

- **账号**：admin
- **密码**：admin123

## 数据库表结构

### admins（管理员表）
- id: 自增主键
- username: 用户名
- password: 密码（哈希存储）
- name: 姓名
- created_at: 创建时间

### customers（顾客表）
- id: 顾客编号（C+8位随机字符）
- name: 姓名
- phone: 手机号（唯一）
- balance: 当前余额
- status: 状态（正常/禁用/已删除）
- password: 密码（哈希存储）
- remark: 备注
- created_at: 创建时间
- updated_at: 更新时间

### transactions（交易记录表）
- id: 自增主键
- customer_id: 顾客ID
- transaction_type: 交易类型（充值/消费）
- amount: 交易金额
- balance_before: 交易前余额
- balance_after: 交易后余额
- transaction_time: 交易时间
- operator: 操作人
- remark: 备注
- record_id: 关联就诊记录ID

### records（就诊记录表）
- id: 就诊单号（RZ+年月日+流水号）
- customer_id: 顾客ID
- visit_date: 就诊日期
- doctor: 接诊医生
- services: 服务项目（JSON）
- diagnosis: 诊断结果
- treatment: 治疗方案
- total_amount: 合计金额
- discount_amount: 优惠金额
- actual_amount: 实付金额
- payment_method: 支付方式
- follow_up_date: 复诊日期
- remark: 备注
- created_at: 创建时间
- updated_at: 更新时间

## 注意事项

1. 本服务使用Supabase作为云数据库，需要先注册Supabase账号并创建项目。
2. 所有API接口（除登录外）都需要在请求头中携带JWT令牌：`Authorization: Bearer YOUR_TOKEN`。
3. 管理与统计类接口需要管理员权限。
4. 生产环境中请修改JWT_SECRET为强随机字符串，并妥善保管 Supabase Service Role Key。

## 部署到 Vercel（后端）

- 作为独立 Vercel Project 部署时，将 Root Directory 设为 `backend/`
- Serverless 入口为 `api/[...all].js`，会导出 Express `app` 供 Vercel 按需触发
