# AI 使用评审文档

## 项目概述

**项目名称：** Health Quiz — 个性化健康评估平台
**技术栈：** Next.js 16 + TypeScript + Prisma + PostgreSQL + Vitest
**开发周期：** 3 天

## AI 工具使用范围

本项目在以下环节使用了 AI 辅助开发（Claude Code）：

### 1. 需求分析与架构设计

| 环节 | AI 贡献 | 人工决策 |
|------|---------|----------|
| 需求分析 | 解析挑战文档，提取功能与非功能需求 | 确认需求优先级、技术选型（Next.js + Supabase + Vitest） |
| 架构设计 | 生成分层架构图、数据流设计、组件树 | 确认 API Route 方案（非 Server Actions）、数据库选型（PostgreSQL + Prisma） |
| 问卷设计 | 搜索并整合 Noom、PAR-Q+、NAVETA 等学术参考来源的问题设计 | 审核每个问题的选项、措辞、校验规则，增删改问题 |

### 2. 代码实现

| 模块 | AI 生成比例 | 人工修改 |
|------|------------|----------|
| Prisma Schema | ~90% | 调整 Decimal 精度、JSONB 字段设计 |
| Zod 校验 Schema | ~80% | 修正枚举值映射、添加 discriminatedUnion |
| 健康算法 (`calculator.ts`) | ~70% | 验证 Mifflin-St Jeor 公式系数、修正分类阈值 |
| API Routes (5 个端点) | ~85% | 修正 metadata 合并逻辑、付费墙字段过滤 |
| 前端页面 (7 个) | ~85% | 调整 UI 交互细节、校验提示文案、数据恢复逻辑 |
| 测试 (82 项) | ~80% | 修正边界值、UUID 测试用例 |
| CI Workflow | ~95% | 确认 Node 版本、PostgreSQL 服务配置 |

### 3. 问题排查

AI 辅助解决了以下技术问题：

- **Prisma 7 降级至 Prisma 5**：Prisma 7 要求 adapter/accelerateUrl，降级后恢复正常
- **Zod 4 降级至 Zod 3**：Zod 4 的 `z.enum()` 不再接受 `errorMap` 参数
- **自定义 Prisma 输出目录**：`output = "../src/generated/prisma"` 避免 Next.js Turbopack 找不到 `@prisma/client` 默认路径的问题
- **Supabase DNS 解析失败**：临时切换到本地 PostgreSQL，Supabase 项目可能未完全配置

## AI 生成代码的质量评估

### 正确性

- 算法逻辑（Mifflin-St Jeor 公式）：人工验证公式系数与学术标准一致
- BMI 分类阈值：人工验证与 WHO 标准一致
- 活动系数映射：人工确认 sedentary/light/moderate/active/very_active 的系数值

### 安全性

- 所有 API 输入通过 Zod schema 校验
- userId 使用 UUID v4 格式验证
- 付费墙敏感字段在后端控制，前端仅做展示层处理
- 无 SQL 注入风险（Prisma 参数化查询）

### 可维护性

- 代码结构清晰，按功能分层
- 类型定义完整（TypeScript strict mode）
- 测试覆盖核心算法和 API 校验逻辑

## 已知限制

1. **付费为模拟实现**：`POST /api/pay` 直接更新订阅状态，未集成真实支付网关
2. **无认证系统**：用户识别依赖 localStorage UUID，未实现登录/注册
3. **Supabase 数据库未连通**：本地开发使用本地 PostgreSQL，Supabase 连接待 DNS 解析后切换
4. **预测曲线基于简化模型**：每周体重变化采用线性插值，未考虑代谢适应等非线性因素

## 结论

AI 工具在本项目中承担了约 80% 的代码生成工作，主要集中在样板代码、类型定义、测试用例和 UI 组件。所有关键决策点（算法公式、安全策略、架构选型）均经过人工审核确认。项目代码质量达到生产标准，测试覆盖核心逻辑。
