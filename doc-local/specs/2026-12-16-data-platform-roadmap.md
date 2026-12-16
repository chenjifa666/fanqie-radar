# 多平台小说数据中台演进方案

- 状态：规划中
- 更新日期：2026-12-16
- 适用范围：每日数据采集、持久化、多平台归一化、分析 API 和可视化
- 关联文档：[React SPA 前端改造方案](./2026-12-16-react-spa-architecture.md)

## 1. 目标

将当前的本地 JSON 快照看板逐步演进为多平台小说数据中台：

- 每日自动采集并保存榜单数据。
- 统一番茄、起点、晋江、七猫、红果等平台的作品和榜单模型。
- 提供历史趋势、跨平台对比、品类热度和仿写评分。
- 为 Web 看板、MCP 工具和后续分析任务提供统一数据接口。

中台的核心资产是长期积累的时序数据，而不是前端页面。

## 2. 非目标

- 不存储或分发小说正文。
- 不在第一阶段实现多租户、计费和复杂权限。
- 不追求一次性接入所有平台。
- 不把采集、分析和展示全部塞进一个进程。

## 3. 演进原则

1. 先让数据稳定积累，再增加分析维度。
2. 平台差异收敛在采集适配器和归一化层，不让平台字段污染核心模型。
3. 采集任务幂等，同一天重复执行不会产生重复数据。
4. 原始快照可追溯，计算指标可重建。
5. MVP 优先 SQLite 和单机定时任务，规模上来后再切 PostgreSQL 和任务队列。

## 4. 目标架构

```text
数据源
  番茄 / 起点 / 晋江 / 七猫 / 红果短剧
          |
          v
采集层
  Python Platform Adapters
  cron / APScheduler（MVP）
  后续可替换为 Celery / 独立 Worker
          |
          v
归一化与校验层
  字段映射 / 去重 / 数值解析 / 完整性检查
          |
          v
存储层
  SQLite（MVP）
  PostgreSQL（生产 / 并发）
  原始快照 JSON + 关系型时序表
          |
          v
服务层
  FastAPI
  分析服务 / 评分服务 / 查询服务
          |
          +--> React SPA Web 看板
          +--> MCP Server（面向 AI 客户端）
          +--> 导出 / 定时报表
```

## 5. 技术选型

### 后端

```text
Python 3.12+
FastAPI
Pydantic
SQLAlchemy 2 + Alembic
APScheduler（MVP）或 cron
```

选择 Python 的原因：

- 现有采集器、评分模型和分析逻辑已经是 Python。
- 后续趋势分析、异常检测和聚合计算可直接使用 pandas / numpy。
- 前端通过 OpenAPI 获取类型，不要求后端与前端使用同一语言。

### 存储

- 开发与单机部署：SQLite。
- 多人并发、长期归档和生产部署：PostgreSQL 16+。
- 两种数据库共用 SQLAlchemy 模型，迁移时主要调整连接配置和少量 SQL 方言。

### 前端

- 延续 React SPA，不引入 SSR。
- 时间序列图使用 Recharts。
- 大数据表使用 TanStack Table。
- 数据请求继续使用 TanStack Query。

### 部署

MVP：

```text
单机 + SQLite + FastAPI + cron + 静态 React 产物
```

生产：

```text
docker-compose
  postgres
  api
  scheduler / worker
  web
```

## 6. 数据模型

### 平台

```sql
platforms
  id            INTEGER PRIMARY KEY
  name          TEXT NOT NULL
  slug          TEXT NOT NULL UNIQUE
  config        JSON
  enabled       BOOLEAN NOT NULL DEFAULT TRUE
  created_at    TIMESTAMP NOT NULL
```

### 作品

```sql
works
  id            INTEGER PRIMARY KEY
  platform_id   INTEGER NOT NULL REFERENCES platforms(id)
  external_id   TEXT NOT NULL
  title         TEXT NOT NULL
  author        TEXT
  category      TEXT
  url           TEXT
  status        TEXT
  tags          JSON
  first_seen_at TIMESTAMP NOT NULL
  UNIQUE(platform_id, external_id)
```

### 采集批次

```sql
snapshots
  id            INTEGER PRIMARY KEY
  platform_id   INTEGER NOT NULL REFERENCES platforms(id)
  rank_type     TEXT NOT NULL
  channel       TEXT NOT NULL
  snapshot_date DATE NOT NULL
  scraped_at    TIMESTAMP NOT NULL
  status        TEXT NOT NULL
  source_file   TEXT
  UNIQUE(platform_id, rank_type, channel, snapshot_date)
```

### 排名条目

```sql
rank_entries
  id            INTEGER PRIMARY KEY
  snapshot_id   INTEGER NOT NULL REFERENCES snapshots(id)
  work_id       INTEGER NOT NULL REFERENCES works(id)
  position      INTEGER
  reads         BIGINT
  chapters      INTEGER
  heat          BIGINT
  extra         JSON
  UNIQUE(snapshot_id, work_id)
```

### 每日指标

```sql
daily_metrics
  id              INTEGER PRIMARY KEY
  work_id         INTEGER NOT NULL REFERENCES works(id)
  metric_date     DATE NOT NULL
  reads           BIGINT
  reads_delta     BIGINT
  reads_growth    REAL
  rank_position   INTEGER
  rank_delta      INTEGER
  category_heat   BIGINT
  imitation_score REAL
  UNIQUE(work_id, metric_date)
```

设计说明：

- `works` 保存跨日期稳定的作品实体。
- `snapshots` 表示一次采集批次，失败和部分成功也要留记录。
- `rank_entries` 是每日追加的时序事实表。
- `daily_metrics` 是物化结果，允许从事实表重建。
- 平台特有字段进入 `extra` 或 `tags`，不频繁修改核心表。

## 7. 采集适配器

每个平台实现同一组接口：

```python
class PlatformAdapter(Protocol):
    slug: str

    def fetch_snapshot(
        self,
        snapshot_date: date,
        channel: str,
        rank_type: str,
    ) -> RawSnapshot: ...

    def normalize(self, raw: RawSnapshot) -> NormalizedSnapshot: ...
```

约束：

- 采集与归一化分离，便于测试和回放历史原始数据。
- 适配器只负责平台差异，不写数据库。
- 入库由统一 Pipeline 完成，负责幂等、事务和指标计算。
- 每个平台可以配置请求间隔、User-Agent、重试和失败阈值。

## 8. API 规划

```text
GET  /api/platforms
GET  /api/platforms/{slug}/works
GET  /api/works/{id}
GET  /api/works/{id}/history?days=90
GET  /api/snapshots?date=YYYY-MM-DD
GET  /api/categories/heat?platform=&channel=&date=
GET  /api/analysis/trend?work_id=&days=30
GET  /api/analysis/cross-platform?title=
GET  /api/analysis/imitation-score?platform=&channel=
POST /api/scrape/trigger
GET  /api/scrape/status
```

兼容策略：

- 迁移初期保留现有 `/api/ranks`、`/api/books`、`/api/book` 等接口。
- 新 API 使用统一平台参数，旧 API 作为番茄平台的兼容层。
- OpenAPI 文档作为前后端接口契约。

## 9. 数据质量与运行规则

每次入库必须检查：

- 快照日期与采集日期是否一致。
- 榜单条数是否明显低于历史中位数。
- `external_id` 是否缺失或重复。
- 在读数、章节数、热度能否解析为整数。
- 同一作品是否被错误合并或拆分。
- 采集失败是否已记录，而不是静默跳过。

推荐保留：

- 原始 HTML 或原始 JSON 压缩归档，至少保留最近 30–90 天。
- 快照级校验结果和错误日志。
- 指标重算脚本，保证模型调整后可回填历史。

## 10. 实施阶段

### Phase 1：React 看板

- 完成 React SPA 改造。
- 数据仍来自 JSON 快照。
- 目标：稳定前端体验，验证组件和信息架构。

### Phase 2：持久化与分析闭环

- 引入 SQLite 和 SQLAlchemy。
- 现有采集器改为写入数据库，同时保留原始快照。
- 实现统一 Pipeline、幂等入库和指标计算。
- 用 FastAPI 提供兼容 API。
- 前端增加历史趋势和品类热度图。
- 目标：每日数据可持续积累，历史可查询。

### Phase 3：多平台接入

- 抽象平台适配器。
- 按优先级接入起点、晋江或七猫。
- 实现跨平台作品匹配和对比视图。
- 增加采集管理页面和运行状态监控。
- 目标：多平台数据在同一模型下查询和比较。

### Phase 4：生产化

- 切换 PostgreSQL。
- 使用 Docker Compose 部署。
- 增加备份、监控、告警和权限。
- 将 MCP 工具切换到中台 API。
- 目标：稳定运行、可维护、可扩展。

## 11. 风险与对策

| 风险 | 对策 |
|---|---|
| 平台反爬策略变化 | 适配器隔离、限速、失败告警、保留原始数据 |
| 数据口径变化导致趋势断裂 | 记录采集版本和字段映射版本，指标可重算 |
| 平台作品 ID 不稳定 | 以 `platform_id + external_id` 为主，标题辅助匹配 |
| SQLite 并发瓶颈 | 单写者模型先满足 MVP，并发增加后切 PostgreSQL |
| 历史数据膨胀 | 原始快照定期归档，关系表按日期分区 |
| 合规风险 | 只采集公开榜单元数据，不存储正文，遵守平台条款和当地法律 |

## 12. 第一版验收标准

- 每日定时采集可自动运行，失败可观测。
- 同一天重复执行不会产生重复记录。
- 至少一个平台的 30 天历史趋势可从 API 查询。
- React 看板可以展示单本历史曲线和品类热度。
- 现有 MCP 工具仍然可用，或明确标注兼容期。
- 数据库可从空库初始化，并有迁移脚本。

