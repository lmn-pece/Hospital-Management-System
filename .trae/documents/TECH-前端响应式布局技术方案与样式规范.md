## 1.Architecture design
```mermaid
graph TD
  A["用户浏览器(手机/平板/桌面)"] --> B["React 前端应用(Vite)"]
  B --> C["React Router 路由"]
  B --> D["样式系统(CSS Tokens + 响应式断点)"]
  B --> E["现有 HTTP API(fetchApi)"]

  subgraph "Frontend Layer"
    B
    C
    D
  end

  subgraph "Service Layer"
    E
  end
```

## 2.Technology Description
- Frontend: React@18 + react-router-dom@6 + TypeScript@5 + vite@5
- Styling: 原有内联 style 逐步抽离为全局 Tokens（CSS Variables）+ 页面级样式（CSS Modules 或 scoped CSS 文件）
- Backend: 无需新增；沿用现有 HTTP API（用于登录、顾客、记录、统计）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /login | 登录页 |
| / | 已登录管理员进入后台；未登录跳转 /login |
| /admin | 管理员后台首页（统计概览） |
| /admin/customers | 顾客列表 |
| /admin/customers/:id | 顾客详情 |
| /admin/customers/deleted | 已删除顾客列表 |
| /admin/records | 就诊记录列表 |
| /admin/records/:id | 就诊记录详情 |
| /admin/add-record/:customerId | 新增就诊记录 |
| /admin/statistics | 统计报表 |

## 4.断点策略（桌面优先）
> 采用“桌面优先 + max-width 降级”策略，避免破坏现有桌面布局。
- XL：≥1200px（桌面宽屏）
- LG：992–1199px（桌面/小笔记本）
- MD：768–991px（平板）
- SM：480–767px（大屏手机）
- XS：320–479px（主流手机最小可用宽度）

建议约定：
- `@media (max-width: 991px)`：进入“平板及以下”布局（侧栏抽屉化）
- `@media (max-width: 767px)`：进入“手机”布局（列表卡片化、间距收敛）
- `@media (max-width: 479px)`：进入“窄屏”布局（字号/按钮/标题换行策略）

## 5.样式规范（Tokens + 组件状态）
### 5.1 全局 Tokens（建议写入 :root）
- 颜色
  - `--color-brand: #646cff`（主色）
  - `--color-bg: #f9fafb`（内容背景）
  - `--color-surface: #ffffff`（卡片/面板）
  - `--color-text: #111827`，`--color-muted: #6b7280`，`--color-danger: #dc2626`
- 字体与字号（建议使用 clamp 保持自适应）
  - `--font-size-h1: clamp(18px, 2.2vw, 22px)`
  - `--font-size-base: 14px`（移动）/`16px`（桌面）
- 间距（8px 体系）
  - `--space-1: 4px` `--space-2: 8px` `--space-3: 12px` `--space-4: 16px` `--space-6: 24px` `--space-8: 32px`
- 圆角与阴影
  - `--radius-sm: 6px` `--radius-md: 12px`
  - `--shadow-sm: 0 4px 6px rgba(0,0,0,0.05)`

### 5.2 布局规范
- 页面容器：`max-width` + `padding-inline`，保证大屏不“拉伸空旷”、小屏不贴边。
- 主结构：桌面 `Header + Sidebar + Main`；≤MD 改为 `Header + Main`，Sidebar 变抽屉。
- 列表：桌面可表格/多列；≤SM 使用卡片列表（避免横向滚动）。
- Grid：使用 `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))` 实现流式换列（现统计卡片已具备雏形）。

### 5.3 交互与可用性
- 点击目标：按钮/菜单项高度 ≥ 40px；列表项可整卡点击。
- 表单：输入框高度 ≥ 40px；错误提示就近展示；提交按钮在移动端置底（可选）。
- 文本溢出：标题可省略（ellipsis）；关键字段换行；禁止主内容横向滚动。

## 6.改造落地建议（不改变业务逻辑）
- 先统一：抽离重复内联 style 为 `layout.css`/`tokens.css`（全局）与各页面局部样式。
- 再适配：优先改后台框架（Header/Sidebar/Main）与列表型页面（顾客/记录）。
- 最后校验：使用 320/375/414/768/1024/1280 宽度做回归，覆盖长标题/空状态/错误态。