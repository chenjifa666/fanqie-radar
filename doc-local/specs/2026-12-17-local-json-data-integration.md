# React 看板本地 JSON 数据接入

- 状态：已实施
- 更新日期：2026-12-17
- 适用范围：`web-react/` 前端与现有 Python 本地 API
- 关联文档：[React SPA 前端改造方案](./2026-12-16-react-spa-architecture.md)

## 1. 目标

在不引入数据库的前提下，让 React 看板直接读取现有 Python API，并继续使用项目内的本地 JSON 快照作为唯一数据源。

## 2. 数据流

```text
data/ + src/fanqie_index/sample_data/
              |
              v
fanqie_index.web（127.0.0.1:8401）
              |
      /api/meta /api/books /api/book
      /api/heat /api/trend /api/hotwords /api/score
      /api/scrape /api/scrape/status
              |
              v
Vite dev server（127.0.0.1:5173，代理 /api 和 /static）
              |
              v
React SPA
  TanStack Query 管理服务端数据
  Zustand 管理筛选与本地收藏
```

## 3. 前端模块

- `src/lib/api/client.ts`：GET/POST 请求封装和错误处理。
- `src/lib/api/types.ts`：本地 API 响应类型。
- `src/lib/api/queries.ts`：TanStack Query hooks 和缓存失效。
- `src/lib/format.ts`：在读、日期和百分比格式化。
- `src/stores/ui.ts`：频道、榜单、搜索、侧栏和候选收藏状态。

## 4. 已接入页面

| 页面 | 数据接口 | 已实现能力 |
|---|---|---|
| 总览 | meta / heat / trend / hotwords / score | 快照统计、趋势摘要、品类热度、书名热词、今日洞察 |
| 榜单浏览 | books / heat / book | 搜索、品类 tab、状态、在读门槛、排序、详情、收藏 |
| 题材分析 | heat / score | 品类吸量排行、仿写评分及维度拆解 |
| 热词趋势 | trend / hotwords | 新上榜、掉榜、排名变化、书名热词 |
| 候选收藏 | localStorage | 收藏展示、取消收藏 |
| 扫榜采集 | scrape / scrape/status / install/status | 启动采集、进度轮询、日志、完成后刷新 |

## 5. 本地状态

- `fanqie-radar-ui` 使用 Zustand `persist` 写入 localStorage。
- 持久化字段：`channel`、`rank`、`favorites`。
- 收藏只保存作品摘要，不保存简介全文。
- 搜索词、筛选条件、弹窗状态属于临时状态，不持久化。

## 6. 修复记录

### 趋势快照排序

原始 `/api/trend` 对完整路径排序，当本地 `data/` 与内置 `sample_data/` 同时存在时，目录名会影响排序，导致新旧快照颠倒。

修复方式：趋势接口改为按 `Path.name` 排序，保证快照严格按文件名日期比较。

回归测试：`tests/test_web.py::test_api_trend_orders_snapshots_by_filename`。

### 榜单品类 Tab 切换

- 品类筛选由锚点跳转改为 tab 直接筛选，避免长列表中的滚动跳跃。
- 点击 tab 只更新分类查询参数，列表原地刷新，不改变 URL，也不触发页面滚动。
- 频道或榜单切换时，品类自动回到“全部”；通过派生状态实现，不使用 effect 重置。
- “全部”模式平铺书卡网格，不再按品类分组渲染。
- Playwright 验证：女频阅读榜 180 本 → 豪门总裁 10 本 → 全部恢复 180 本；切换男频、新书榜后“全部”tab 自动选中。

## 7. 验证结果

- Python 测试：`33 passed`。
- 前端：`npm run typecheck`、`npm run lint`、`npm run build` 通过。
- Playwright：总览、榜单、详情、收藏、题材分析、热词趋势和扫榜页均正常加载；品类 tab 筛选、频道/榜单切换重置、搜索和详情弹窗通过。
- 真实本地数据：8 份快照、1320 本书、最新日期 2026-12-15。
- 1280px 和 768px 视口无横向溢出。

## 8. 当前限制

- 生产构建尚未接入 Python 静态托管，仍由 Vite dev server 代理 API。
- “数据源”和“设置”页面保留占位。
- 扫榜任务已接通接口，但未在自动化测试中实际发起外网采集。
- 前端包暂未做路由级代码分割。

