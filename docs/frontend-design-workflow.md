# 🎨 头条新闻 Frontend — 设计系统 & 构建工作流

> **面向 agent 执行**。本文档完全自洽，agent 可按章节直接落地代码，无需额外设计决策。
> 工作目录：`frontend/`（Vite + React 19 + TypeScript 6 + Tailwind CSS v4 + shadcn/ui）

---

## 1. 全局设计 Token（已固定，不可更改）

所有 CSS 变量写入 `src/index.css` 的 `@theme` 块 + `:root` 块。Tailwind v4 会自动把它们变为 `text-brand`、`bg-surface` 等类。

### 1.1 Brand 色系（BLUE — 头条蓝）

| Token | 值 | 用途 |
|---|---|---|
| `--brand` | `#007BFF` | 主色：顶栏、按钮、链接、Tab 选中线、active 态 |
| `--brand-hover` | `#0069D9` | 按钮/链接 hover 深色 |
| `--brand-light` | `#E8F0FE` | 选中态胶囊背景、标签背景、输入框聚焦 ring |
| `--brand-foreground` | `#FFFFFF` | 着 brand 色之上的文字 |

### 1.2 表面 & 背景

| Token | 值 | 用途 |
|---|---|---|
| `--background` | `#F8FAFC` | 页面底色（偏冷的浅灰蓝） |
| `--surface` | `#FFFFFF` | 卡片、输入框、顶栏容器 |
| `--surface-warm` | `#F5F5F0` | 首页 feed 旧色（保留） |

### 1.3 文字层次（INK 阶梯）

| Token | 值 | 用途 |
|---|---|---|
| `--foreground` | `#1E293B` | 标题、重点正文（INK） |
| `--muted-foreground` | `#334155` | 正文段落（BODY） |
| `--subtle` | `#64748B` | 次级文字：来源、时间、评论数（MUTED） |
| `--faint` | `#94A3B8` | placeholder、分割线标注 |
| `--border` | `#E2E8F0` | 分割线、输入框描边 |
| `--shadow-color` | `#E2E8F8` | 卡片投影色 |

### 1.4 字体

```css
--font-sans: "Noto Sans SC", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
--font-serif: "Noto Serif SC", "Source Serif 4", Georgia, serif;  /* 标题用 */
--font-mono: ui-monospace, Consolas, monospace;
```

> **FALLBACK**：所有 font-family 必须有 system-ui 兜底。线上用 Google Fonts（`<link preempt>`），离线回退到微软雅黑。

### 1.5 圆角阶梯

| 名称 | 值 | 用途 |
|---|---|---|
| `--radius-sm` | `6px` | 标签、chip |
| `--radius-md` | `10px` | 搜索框、输入框 |
| `--radius-lg` | `12px` | 卡片 |
| `--radius-pill` | `999px` | 胶囊按钮、底部 Tab |

### 1.6 字号阶梯（移动端偏大）：

```css
text-logo:   18px / 600  — 品牌标题
text-title:  16px / 600  — 页面/区块标题
text-body:   15px / 400  — 正文、tab 文字、输入
text-meta:   11px / 400  — 来源、时间、评论
text-label:  10px / 500  — 小标签 chip
```

---

## 2. 空间系统

- **页面水平 padding**：`16px`（`px-4`）
- **组件间距**：`8px`（相关项） / `12px`（卡片间） / `24px`（区块间）
- **底部 Tab 安全区**：`safe-area-inset-bottom` + `82px` 高度
- **固定顶栏**：高度 `68px`（含状态栏 `28px` + 操作栏 `40px`）
- **卡片结构**：`bg-surface` + `rounded-[12px]` + `p-3` + 微投影 `shadow-[0_2px_8px_#E2E8F8]`

---

## 3. 组件规范

### 3.1 顶栏（Header）

- 左：Logo（`T` 图标）+ "头条新闻" `font-logo text-brand-foreground`
- 右：搜索图标 + 头像（圆形 `w-7 h-7`）
- `bg-brand text-white`
- `sticky top-0 z-50`
- 滚动超过 80px 后加 `shadow-md backdrop-blur`

### 3.2 频道 Tab 栏

- 横向滚动（`overflow-x-auto` + snap）
- 每个 Tab `h-10 px-3 text-body whitespace-nowrap`
- 选中态：`text-brand font-600` + 底部 2px 蓝色下划线（`::after` 伪元素）
- 非选中：`text-muted-foreground`
- `bg-surface`，底部 hairline `border-b border-border`

### 3.3 新闻卡片（4 种变体）

| 变体 | Tailwind 组合 | API `cover_image` 状态 |
|---|---|---|
| **纯文** | `p-3` 仅标题 + meta 行 | `null` / 空 |
| **左文右图** | `flex gap-3`，文字 `flex-1`，图 `w-24 h-18 rounded` `object-cover` | `cover_image` 存在 |
| **上文大图** | `block`，图 `w-full h-40 rounded-t` | `cover_image` 为大横幅 |
| **三图** | `flex gap-2` 三图横排 | 多图字段（扩展） |

**Card metadata 行**统一：
```
[source] · [N]条评论 · [相对时间]
     ↑ muted-foreground  ↑ meta font
```

### 3.4 底部 Tab Bar（iOS capsule 风格）

- `fixed bottom-2 left-4 right-4 h-[52px] rounded-full bg-surface/80 backdrop-blur-md shadow-lg`
- 4 个 item：`首页` `发现` `收藏` `我的`
- 每个：图标 `w-5 h-5` + 标签 `text-[10px]`
- 选中项：`text-brand` + 浅蓝胶囊 `bg-brand-light rounded-full px-3 py-1`
- 当前选中：`首页`

### 3.5 按钮

复用 `shadcn/ui Button`（已创建 `@/components/ui/button.tsx`），默认 `variant="default"` 为新蓝色主题（需把 `bg-primary` 指向 `bg-brand`）。

### 3.6 表单输入

- `w-full h-11 rounded-[10px] border border-border bg-surface px-3 text-body outline-none focus:ring-2 focus:ring-brand-light focus:border-brand transition`
- 标签：`text-body font-500 mb-1`
- placeholder：`text-faint`
- 错误态：`border-destructive` + 下方红色 `text-xs`

---

## 4. 响应式 & 移动端约束

- **最大宽度**：`max-w-md mx-auto`（390px 设计基准，限制桌面不超过 430px）
- **viewport-fit=cover**：已配置在 `index.html`
- **安全区**：顶部 `env(safe-area-inset-top)`，底部 `env(safe-area-inset-bottom)`
- **overscroll-behavior-y: none`：禁止 WebView 下拉透传
- **字号下限 15px**：中文小于 14px 阅读吃力

---

## 5. 路由结构（React Router v7）

```
/                  → HomePage        公开 ← GET /news
/search            → SearchPage      公开 ← GET /search/articles + /search/suggest
/article/:id       → ArticleDetail   公开 ← GET /news/{id} + /news/{id}/status
/login             → LoginPage       公开 ← POST /auth/login
/register          → RegisterPage    公开 ← POST /auth/register
/forgot-password   → ForgotPassword  公开 ← POST /auth/password/forgot
/reset-password    → ResetPassword   公开 ← POST /auth/password/reset
/collections       → CollectionsPage 需登录 ← GET /users/collections + folders
/history           → HistoryPage     需登录 ← GET /users/history (+DELETE)
/profile           → ProfilePage     需登录 ← GET/PATCH /users
/publish           → PublishPage     需登录 ← POST /news / PATCH /news/{id}
/discover          → DiscoverPage    公开
```

---

## 6. 已渲染设计稿（PNG 参照物）

文件位置：`frontend/` 根目录

| 文件 | 尺寸 | 对应路由 |
|---|---|---|
| `toutiao-v2.png` | 390×844 | `/` 首页信息流 |
| `login.png` | 390×844 | `/login` |
| `collections.png` | 390×844 | `/collections` |
| `detail.png` | 390×844 | `/article/:id` |
| `search.png` | 390×844 | `/search` |

> ⚠️ 渲染脚本在 `frontend/pages/` 下（`common.py` / `login.py` / `saved.py` / `detail.py` / `search.py`），依赖 WSL Ubuntu + Pillow 环境 + Windows 字体目录。**不要**在生产前端代码引用它们。

---

## 7. 待构建页面 UI 规范

以下 6 个页面尚未渲染，agent 需根据 Token + 组件规范给出 React 实现。

### 7.1 RegisterPage（注册页）
- 与 LoginPage 视觉对称
- 字段：用户名 / 邮箱 / 密码 / 确认密码
- 底部："已有账号？去登录" 文字链接

### 7.2 ForgotPasswordPage（忘记密码）
- 单输入框（邮箱）
- 提示文案："输入注册邮箱，我们将发送重置链接"
- 按钮："发送重置邮件"

### 7.3 ResetPasswordPage（重置密码）
- 两输入框（新密码 / 确认密码）
- 提示："请设置不低于 6 位的新密码"

### 7.4 DiscoverPage（发现页）
- 顶栏："发现" + 右搜索图标
- 内容：热榜横排 3张小卡 + 话题标签瀑布流（两列 `grid grid-cols-2`）
- 热榜小卡：1/2/3 排名圆形徽章 + 文章标题 + 🔥 热度

### 7.5 HistoryPage（浏览历史）
- 顶栏："浏览历史" + 右"清空"文字按钮
- 按日期分组（今天 / 昨天 / 更早）
- 列表与 CollectionsPage 卡片样式一致
- 历史项无 ★ 收藏图标

### 7.6 ProfilePage（个人中心）
- 头像（`w-16 h-16`）+ 昵称 + 简介
- 三栏数据统计：获赞 / 收藏 / 关注
- 入口列表：我的文章(→ /user/:id)、浏览历史、账号设置、夜间模式 toggle
- 顶部胶囊按钮："编辑资料"

### 7.7 PublishPage（写文章）
- 顶栏：左"取消"、中"写文章"、右"发布"按钮
- 标题输入框（单行，placeholder "请输入标题"）
- 封面上传区域（dashed 边框虚线 + 📷 图标，点击上传）
- 分类 Select（科技 / 财经 / 体育 / 娱乐 / 国际 / 教育）
- 正文 Textarea（自适应高度 min-h-[50vh]，Markdown 预览 Toggle）
- 底部工具栏：草稿 / 存为草稿 / 发布

---

## 8. API 对接约定

- Base URL：`http://localhost:8000/api`（开发环境，写 `.env` VITE_API_URL）
- 并发请求用 `Promise.all`
- 鉴权 token 存 `localStorage.auth_tokens`（key 名固定）
- 包装响应：`.code === 0` → 取 `.data`；否则读 `.message` 展示 Toast
- 分页参数统一：`page`（从1）、`page_size`、返回 `{ data, total, page, page_size }`
- Loading / Error / Empty 三态骨架屏用 shadcn `<Skeleton>`

---

## 9. 状态管理

| 状态 | 存储方案 | 库 |
|---|---|---|
| 用户 token | `localStorage` + Context | React Context（手写） |
| 当前用户信息 | App 级 Provider | React Context |
| 收藏/点赞乐观更新 | 本地 API handler 补 | hand-rolled api client |
| 路由 | URL | React Router |
| 服务端数据缓存 | 暂不引入 TanStack | API 调用结果本地缓存 30s |
| 主题暗色 | `prefers-color-scheme: dark` | CSS variables（已配置） |

---

## 10. 任务 Checklist（按执行顺序）

A. **主题落地** — 更新 `src/index.css` 注入 §1 全部 Token（`@theme` + `:root`）
B. **布局骨架** — `App.tsx` 接入 React Router + 底部 Tab Bar + 顶栏
C. **首页 Feed** — 接入 `GET /news`，带 4 种卡片变体，分类 Tab，下拉刷新
D. **搜索页** — `debounce 300ms` 调用 `/search/suggest`，结果列调用 `/search/articles`
E. **详情页** — 渲染 markdown，底部 sticky 交互栏（赞/收藏/评论/分享），相关推荐横滑
F. **登录 / 注册** — 表单 + JWT 存 localStorage + 错误提示
G. **收藏页** — 收藏夹筛选 + 收藏卡片列表
H. **历史页** — 时间分组 + 清空按钮
I. **个人中心** — 资料卡 + 入口列表 + 编辑资料模态
J. **写文章 / 发布** — 富文本 + 封面上传 + 分类选择
K. **发现页** — 热榜 + 话题瀑布流
L. **暗色模式验证** — 切换系统 palette 检查可读性

---

## 11. 验收标准

- 全部 Token 与设计稿颜色一致（取色器核验 `#007BFF` / `#1E293B`）
- 中文在 375px / 390px / 414px 三个宽度下无溢出
- 触摸目标 ≥ 44px × 44px（Apple HIG）
- 5 个设计稿路由页面与设计稿 1:1 还原
- 6 个新页面与 Token + 组件规范一致
- `npm run build` 通过，无 TS 错误
