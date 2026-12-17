# React SPA 前端改造方案

- 状态：Phase 1 已实施
- 更新日期：2026-12-16
- 适用范围：`web/` 看板前端及其与 Python API 的集成方式
- 关联文档：[多平台数据中台演进方案](./2026-12-16-data-platform-roadmap.md)

## 1. 背景

现有看板由原生 HTML、CSS 和 JavaScript 实现：

- `web/index.html`
- `web/style.css`
- `web/app.js`

当前实现无框架、无打包、无运行时依赖，符合项目早期的「零配置、零第三方依赖」定位。但随着页面功能和数据规模增长，手写 DOM 操作、散落的异步状态和样式维护成本会持续上升。

目标是在不改变 Python 后端和现有 JSON API 的前提下，将看板升级为 React SPA，并把视觉风格调整为更克制、专业的后台工作台风格。

## 2. 目标与非目标

### 目标

- 使用 React 组件化重构看板。
- 保持 `fanqie-radar-web` 的启动方式和「Python 运行时零 Node.js 依赖」。
- 复用现有 `/api/*` 接口，后端 API 行为不变。
- 支持榜单切换、搜索、筛选、排序、收藏、详情、扫榜和侧栏分析。
- 建立可维护的类型、数据请求、状态和样式分层。
- 为后续接入数据库和多平台数据保留演进空间。

### 非目标

- 不引入 SSR、RSC、Server Actions 或 SEO 能力。
- 不在本阶段建设用户系统、权限、云端部署和多租户。
- 不在本阶段重构 Python 领域逻辑或替换 JSON 快照存储。
- 不追求复制参考图的全部业务模块，只采用其视觉语言和布局原则。

## 3. 架构决策

### 采用

```text
Vite 8
React 19.3 + React Compiler 1.0
React Router 8（SPA / Data Mode）
Tailwind CSS 4
shadcn/ui（Base UI）
TanStack Query 5
Zustand 5
TypeScript 7
```

版本以 2026-12-16 生态状态为参考，实施时锁定 `package-lock.json`，不直接使用浮动的 `latest`。

### 不采用元框架

不采用 Next.js、TanStack Start 或其他 SSR 元框架，原因如下：

1. 项目是本地单用户数据分析看板，没有 SEO、SSR、RSC 或服务端鉴权需求。
2. 生产环境由 Python 标准库 HTTP 服务托管静态文件，引入 Node.js 运行时服务会破坏现有部署模型。
3. RSC 会引入持续的安全补丁和框架升级成本，与本地工具的收益不匹配。
4. 现有数据全部来自本地 API，不需要 Server Components 做服务端取数。

### 不上 TanStack Redact

Redact 仍处于早期版本，采用同步渲染并失去时间切片能力。当前项目不是客户端体积瓶颈场景，暂不引入。

## 4. 目标架构

```text
Browser
  React SPA（Vite build 产物）
    React 19 + React Compiler
    React Router（SPA）
    Tailwind CSS 4 + shadcn/ui
    TanStack Query（请求、缓存、失效、轮询）
    Zustand（筛选条件、候选列表、UI 状态）
          |
          | fetch /api/*
          v
Python stdlib HTTP Server
  /api/* -> schema / analysis / scoring / scraper
  静态文件 -> web/
```

关键约束：

- 开发阶段由 Vite dev server 代理 `/api/*` 到 Python 服务。
- 发布阶段执行 `npm run build`，产物输出到 `web/`。
- 用户仍然只执行 `pip install .` 和 `fanqie-radar-web`。
- Python 后端不依赖 Node.js，Node.js 只存在于开发和构建阶段。

## 5. 目录规划

```text
fanqie-radar/
  web-react/                  React 源码
    src/
      app/                    应用入口、路由、全局 Provider
      components/             通用组件（Button、Modal、Select、EmptyState）
      features/
        ranks/                榜单切换、筛选、书卡列表
        book-detail/          单本详情
        analysis/             热度、趋势、热词面板
        candidates/           候选收藏
        scrape/               扫榜流程与进度
      lib/
        api.ts                API 客户端与类型
        query.ts              QueryClient 配置和 query keys
      stores/
        ui.ts                 筛选、面板、弹窗状态
      styles/
        globals.css
    package.json
    vite.config.ts
    tsconfig.json
  web/                        当前前端；迁移完成后改为 build 产物
  web-legacy/                 旧前端备份，可通过启动参数回退
```

## 6. 视觉与组件策略

目标风格：浅灰背景、白色卡片、弱边框、轻阴影、单一强调色、较高信息密度。

建议的设计令牌：

```text
背景：         #F5F6FA
卡片：         #FFFFFF
主文字：       #17181C
次文字：       #6B7280
分隔线：       #E8EAF0
强调色：       #16A34A（或项目确定的主色）
危险色：       #DC2626
圆角：         12px / 16px
阴影：         0 1px 3px rgba(0, 0, 0, 0.08)
```

组件映射：

| 现有功能 | React 实现 |
|---|---|
| 频道/榜单/排序切换 | Segmented Control |
| 品类快跳 | Tabs 或侧栏导航 |
| 搜索与筛选 | SearchInput + FilterChips + Select |
| 书卡流 | Responsive Card Grid |
| 热度/趋势/热词/候选 | 右侧 Insight Panel 或抽屉 |
| 单本详情 | Dialog / Slide-over |
| 扫榜进度 | Dialog + Progress + 日志列表 |
| 收藏 | Zustand + `localStorage` 持久化 |

## 7. 数据层设计

TanStack Query 管理所有服务端状态：

```text
['meta']
['books', channel, rank, filters, sort]
['ranks', channel, rank, category]
['heat', channel, rank]
['trend', channel, rank]
['hotwords', channel, rank]
['book', bookId]
['scrape-status']
```

行为约定：

- 榜单、筛选或排序变化时更新 query key，由 TanStack Query 自动请求。
- 扫榜过程中使用 `refetchInterval` 轮询 `/api/scrape/status`。
- 扫榜完成后执行 `invalidateQueries`，刷新 meta、books、heat、trend 和 hotwords。
- 收藏属于客户端状态，使用 Zustand 管理并同步到 `localStorage`。
- 请求失败显示可重试的错误态，不用空白页面替代。

## 8. 性能策略

- 开启 React Compiler，避免手写无意义的 `useMemo` / `useCallback`。
- 首屏书卡按需渲染；如果 300 本以上明显卡顿，再引入 `@tanstack/react-virtual`。
- 搜索输入做 200–300ms 防抖。
- 书卡网格使用稳定的 `book_id` key，切换品类 tab 时避免整列表重排。
- 构建产物目标：JavaScript gzip 后小于 100KB（不含字体和图片）。

## 9. 迁移阶段

### Phase 1：工程骨架

- 创建 Vite + React + TypeScript 工程。
- 配置 Tailwind、shadcn/ui、路径别名和 API 代理。
- 实现应用壳层：侧栏、顶部栏、主内容区、响应式布局。
- 验收：`npm run dev` 可启动，页面壳层在 1280px 和 768px 下正常。

### Phase 2：榜单主流程

- 接入 `/api/meta`、`/api/books`。
- 实现频道、榜单、品类、状态、在读门槛、搜索和排序。
- 实现书卡网格；品类使用 tab 直接筛选，不做锚点滚动和分类分组。
- 验收：切换筛选条件后数据正确刷新，700+ 本书可正常浏览。

### Phase 3：分析与详情

- 接入 `/api/heat`、`/api/trend`、`/api/hotwords`。
- 实现右侧分析面板。
- 接入 `/api/book`，实现详情 Dialog。
- 实现候选收藏和本地持久化。
- 验收：分析数据与旧版一致，收藏刷新页面后不丢失。

### Phase 4：扫榜流程

- 接入 `/api/scrape` 和 `/api/scrape/status`。
- 实现进度条、日志滚动、失败提示和停止状态。
- 完成后刷新相关查询。
- 验收：扫榜全流程可用，进度和错误可见。

### Phase 5：切换与回归

- 将 Vite 构建产物输出到 `web/`。
- 保留 `web-legacy/`，提供 `--ui legacy` 回退入口。
- 运行全部 Python 测试与前端构建。
- 用 Playwright 验证主要页面和关键交互。
- 更新 README、pyproject 打包配置和本文档状态。

## 10. 风险与对策

| 风险 | 对策 |
|---|---|
| React 工程增加开发和发布复杂度 | 仅构建阶段依赖 Node.js，运行时仍由 Python 托管静态文件 |
| 新前端替换旧版后无法回退 | 保留 `web-legacy/` 和启动参数 |
| 740+ 书卡渲染性能下降 | React Compiler + 防抖；必要时引入虚拟滚动 |
| API 类型与前端类型漂移 | 用 OpenAPI 生成类型，或至少集中维护 `api.ts` 类型并加运行时校验 |
| 包体积增长 | Tailwind 按需生成、shadcn 只引入使用中的组件、构建后检查 gzip 体积 |
| 中文排版差异 | 使用 `Noto Sans SC` 或系统字体栈，定义统一字号和行高 |

## 11. 完成标准

- `fanqie-radar-web` 启动后页面功能与旧版等价。
- 32 项现有测试继续通过。
- 前端构建成功，无 TypeScript 错误。
- Playwright 覆盖首页加载、筛选切换、详情打开和扫榜弹窗。
- Python 包的静态资源打包路径正确，干净环境安装后可直接使用。
- 文档、README 和启动参数说明同步更新。

## 12. 实施记录

### 2026-12-17：Phase 1 工程骨架

- 已创建 `web-react/`，采用 Vite 8.4.4、React 19.3.1、TypeScript 7.0.2。
- 已配置 Tailwind CSS 4、shadcn 配置文件和 Base UI 1.9.0 依赖。
- 已启用 Babel React Compiler 预设。
- 已配置 `@/*` 路径别名。
- 已将 `/api` 和 `/static` 开发代理指向 `http://127.0.0.1:8401`，并支持
  `FANQIE_API_PROXY` 覆盖。
- 已接入 React Router 8.5.4、TanStack Query 5 和 Zustand 5。
- 已实现桌面侧栏、顶部工具栏、总览页、占位页和移动端折叠侧栏。
- 已在 1280px 与 768px 视口完成浏览器验证，路由切换和侧栏开合正常，控制台无错误。
- `npm run typecheck`、`npm run lint` 和 `npm run build` 均通过。

当前限制：

- 页面尚未请求真实 API，统计和图表仍为占位状态。
- 构建产物仍输出到 `web-react/dist`，尚未接入 Python 静态托管。
- React Router 8 要求 Node.js `>= 22.22.0`。

