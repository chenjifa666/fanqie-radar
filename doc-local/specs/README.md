# fanqie-radar 技术文档与规范

本目录是项目技术方案、架构决策、开发规范和接口约定的唯一归档位置。

## 目录约定

- `specs/`：架构方案、技术设计、数据模型、接口规范和实施计划。
- 后续如需要，可在本目录下增加 `decisions/`（ADR）、`runbooks/`（运维手册）和 `guides/`（开发指南）。
- 运行时数据、抓取快照和临时产物不得放入本目录。

## 文档命名

所有技术方案、架构设计和规范文档统一使用：

```text
YYYY-MM-DD-<topic>.md
```

日期使用文档创建或最后确认日期，`topic` 使用简短、明确的英文主题。不得只写 `architecture.md`、`plan.md`、`notes.md` 这类无法判断内容的文件名。

示例：

```text
2026-12-16-react-spa-architecture.md
2026-12-16-data-platform-roadmap.md
```

`README.md` 仅作为本目录的索引和命名规范说明，不视为技术方案文档；新增技术文档必须带日期前缀。

## 文档头

每份方案或规范至少包含：

```markdown
# 标题

- 状态：草案 | 已确认 | 已实施 | 已废弃
- 更新日期：YYYY-MM-DD
- 适用范围：...
- 关联文档：...
```

## 维护规则

1. 架构变更先更新文档，再实施代码。
2. 已实施但与文档不一致时，以代码为准并立即回写文档。
3. 被替代的文档保留，状态改为「已废弃」，并注明替代文档。
4. 接口、数据模型和目录结构的变更必须记录影响范围与迁移方式。
5. 文档中的版本号应标注统计日期，避免把瞬时版本当作长期约定。
6. 文件重命名时同步更新本索引和相关文档中的链接。

## 当前文档索引

| 文档 | 内容 | 状态 |
|---|---|---|
| [2026-12-16-react-spa-architecture.md](./2026-12-16-react-spa-architecture.md) | 前端 React SPA 改造方案 | Phase 1 已实施 |
| [2026-12-17-local-json-data-integration.md](./2026-12-17-local-json-data-integration.md) | React 看板本地 JSON 数据接入 | 已实施 |
| [2026-12-16-data-platform-roadmap.md](./2026-12-16-data-platform-roadmap.md) | 多平台小说数据中台演进方案 | 规划中 |

