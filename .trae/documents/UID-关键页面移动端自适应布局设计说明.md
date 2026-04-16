# 关键页面移动端自适应布局设计说明（桌面优先）

## 全局设计（所有页面通用）
### Layout
- 桌面：Flex（`Header(60px)` + `Sidebar(200px)` + `Main(flex:1)`）。
- ≤MD：Sidebar 不占位（隐藏），通过“菜单按钮”打开抽屉；Main 全宽。
- 内容栅格：卡片/统计使用 CSS Grid（auto-fit/minmax），列表使用单列流式。

### Meta Information
- Title：`顾客余额与就诊记录管理系统` + ` - 页面名`
- Description：`后台管理系统：顾客、就诊记录与统计`（按页面补充）
- Open Graph：同 title/description（如有分享需求）

### Global Styles（Tokens 摘要）
- 背景：`--color-bg`；卡片：`--color-surface`；主色：`--color-brand`
- 字体：正文 16px（桌面）/14px（移动）；标题使用 `clamp()`
- 组件状态：
  - Button：默认/hover/disabled；危险操作用 `--color-danger`
  - Link：主色 + hover 加深
  - Focus：可见 outline（键盘可访问）

---

## 1) 登录页（/login）
### Page Structure
- 单屏居中卡片：背景渐变 + 登录卡片（`max-width: 420px; width:100%`）。

### Sections & Components
- Header：系统名称 + 提示语。
- Form：账号、密码、提交按钮；错误提示块；加载时按钮内置 spinner。

### Responsive Behavior
- ≤XS：卡片 padding 从 40px 降至 16–20px；标题允许换行；输入框/按钮保持 100% 宽。

---

## 2) 管理员后台框架页（/admin/*）
### Page Structure
- Header：左侧系统名，右侧用户欢迎语+退出。
- Body：Sidebar 导航 + Main 内容区。

### Sections & Components
- Header
  - 左：标题（长文本可省略或两行）
  - 右：用户名、退出按钮（紧凑按钮样式）
- Sidebar
  - 导航列表（当前页高亮）
- Main
  - 面包屑（可选）+ 页面标题 + 页面主体

### Responsive Behavior
- ≤MD：
  - Sidebar 改为抽屉（从左滑出），Header 左侧显示“菜单按钮”。
  - Main padding 从 32px 降为 16px。
- ≤SM：Header 右侧区域改为下拉菜单或仅保留“退出”图标按钮（避免拥挤）。

---

## 3) 统计报表页（/admin 与 /admin/statistics）
### Page Structure
- 标题区 + 指标卡片网格。

### Sections & Components
- 指标卡片：总顾客数、今日收入、今日就诊（现有）。

### Responsive Behavior
- Grid：`repeat(auto-fit, minmax(240px, 1fr))`（现有思路保留）。
- ≤SM：卡片内数字字号从 2.5rem 降级为 `clamp(20px, 7vw, 36px)`。

---

## 4) 顾客列表页（/admin/customers 与 /admin/customers/deleted）
### Page Structure
- 顶部：页面标题 + 主要操作（若现有）。
- 主体：列表（桌面表格/分栏；移动卡片）。

### Sections & Components
- 列表行/卡片字段建议优先级：姓名 > 电话/标识 > 余额/状态 > 最近就诊/备注（以现有字段为准）。

### Responsive Behavior
- ≤SM：
  - 用卡片替代表格，卡片内两行结构：
    - 第 1 行：姓名（左）+ 余额/状态（右）
    - 第 2 行：电话/备注等
  - 整卡可点击进入详情；避免横向滚动。

---

## 5) 顾客详情页（/admin/customers/:id）
### Page Structure
- 顶部：返回按钮 + 顾客名称。
- 主体：信息分组卡片（基础信息、余额、历史记录入口等）。

### Responsive Behavior
- ≤SM：分组卡片单列纵向；字段使用“标签-值”两行布局，长值自动换行。

---

## 6) 就诊记录列表页（/admin/records）
### Page Structure
- 标题区 + 列表。

### Responsive Behavior
- ≤SM：卡片化，优先展示：日期、顾客、应收/实收、项目摘要；其余信息折叠到“更多”。

---

## 7) 就诊记录详情页（/admin/records/:id）
### Page Structure
- 顶部返回 + 详情主体（分组字段）。

### Responsive Behavior
- ≤SM：字段分组卡片；金额类右对齐；多字段改为两行展示避免拥挤。

---

## 8) 新增就诊记录页（/admin/add-record/:customerId）
### Page Structure
- 顶部：返回 + 标题。
- 主体：表单分组（顾客信息、就诊项目、费用、备注等）。

### Responsive Behavior
- ≤SM：所有控件单列 100% 宽；组间距 16px；提交按钮固定在底部（可选，避免长页找不到按钮）。