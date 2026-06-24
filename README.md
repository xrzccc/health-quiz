# Health Quiz — 个性化健康评估平台

基于 Mifflin-St Jeor 代谢公式的科学健康测评工具，通过 28 题渐进式问卷采集用户身体数据、运动习惯、饮食模式与生活方式，生成包含 BMI、BMR、TDEE、目标预测日期和 52 周体重曲线的个性化健康报告。

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router, Turbopack) |
| 语言 | TypeScript |
| 数据库 | PostgreSQL 16 |
| ORM | Prisma 5 |
| 校验 | Zod 3 |
| 样式 | Tailwind CSS 4 |
| 测试 | Vitest 4 |
| 部署 | Vercel |

## 快速开始

### 前置条件

- Node.js 18+
- PostgreSQL 16（本地或远端）

### 安装与配置

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 填入数据库连接字符串：
# DATABASE_URL="postgresql://user:password@localhost:5432/health_quiz"

# 3. 初始化数据库
npm run db:generate
npm run db:push

# 4. 启动开发服务器
npm run dev
```

访问 http://localhost:3000 查看应用。

### 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Turbopack 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产服务器 |
| `npm run test` | 运行测试套件 |
| `npm run test:watch` | 监听模式运行测试 |
| `npm run db:generate` | 生成 Prisma Client |
| `npm run db:push` | 推送 schema 到数据库 |
| `npm run db:migrate` | 运行数据库迁移 |
| `npm run db:studio` | 打开 Prisma Studio |

## 项目结构

```
src/
├── app/
│   ├── page.tsx                          # 落地页
│   ├── layout.tsx                        # 根布局
│   ├── quiz/
│   │   ├── page.tsx                      # 测评入口（含断点续传）
│   │   ├── layout.tsx                    # 测评公共布局（进度条）
│   │   ├── step1/page.tsx                # Phase 1: 基本信息与目标（Q1-Q5）
│   │   ├── step2/page.tsx                # Phase 2: 身体数据与自我认知（Q6-Q13）
│   │   ├── step3/page.tsx                # Phase 3: 运动习惯与体能（Q14-Q19）
│   │   ├── step4/page.tsx                # Phase 4: 饮食模式与生活方式（Q20-Q28）
│   │   └── results/page.tsx              # 结果页（含付费墙）
│   └── api/
│       ├── assessment/
│       │   ├── step/route.ts             # POST - 保存单步问卷
│       │   ├── progress/route.ts         # GET  - 获取进度
│       │   └── submit/route.ts           # POST - 提交评估，触发计算
│       ├── results/route.ts              # GET  - 获取计算结果（含付费控制）
│       └── pay/route.ts                  # POST - 升级为付费用户
├── lib/
│   ├── prisma.ts                         # Prisma 客户端单例
│   ├── calculator.ts                     # 健康算法（BMI, BMR, TDEE, 预测曲线）
│   ├── validation.ts                     # Zod 校验 schema
│   └── api.ts                            # 前端 API 客户端
├── generated/prisma/                     # Prisma Client 生成输出
└── __tests__/
    ├── calculator.test.ts                # 算法单元测试（19 项）
    ├── validation.test.ts                # 校验单元测试（59 项）
    ├── assessment-api.test.ts            # 评估 API 集成测试
    ├── results-auth.test.ts              # 付费墙集成测试
    └── pay-e2e.test.ts                   # 支付端到端测试
```

## API 文档

所有 API 均返回 JSON，Content-Type: `application/json`。

### POST /api/assessment/step

保存单步问卷数据，支持增量更新。metadata 字段自动与已有数据合并。

**请求体：**

```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "step": 1,
  "data": { "gender": "male", "goal": "lose_weight" },
  "metadata": { "secondary_goals": ["增强肌肉力量"], "deep_motivation": "health" }
}
```

**成功响应 (200)：**

```json
{ "success": true, "currentStep": 1 }
```

**校验：** 每个 step 的 data 字段由 Zod discriminatedUnion 严格校验，无效输入返回 400。

### GET /api/assessment/progress

获取用户当前测评进度。

**查询参数：** `?userId=<uuid>`

**响应：**

```json
{
  "success": true,
  "currentStep": 2,
  "status": "in_progress",
  "data": { "gender": "male", "age": 30, "height": 175, "weight": 85 },
  "metadata": { "body_self_image": "微胖", "physical_limitations": ["以上都没有"] }
}
```

### POST /api/assessment/submit

提交全部评估数据，触发算法计算。校验 7 个必填字段（gender, goal, age, height, weight, targetWeight, activityLevel），全部通过后执行 BMR/TDEE 计算并生成 CalculationResult。

**请求体：**

```json
{ "userId": "550e8400-e29b-41d4-a716-446655440000" }
```

**响应：**

```json
{ "success": true }
```

### GET /api/results

获取计算结果。免费用户返回 `isSubscribed: false`，敏感字段（`targetDate`, `projectedCurve`）被隐藏，同时返回 `lockedFields` 列表。付费用户返回完整数据。

**查询参数：** `?userId=<uuid>`

**免费用户响应：**

```json
{
  "bmi": "27.8",
  "bmiCategory": "超重",
  "bmr": "1799.0",
  "tdee": "2788.5",
  "dailyCalTarget": "2288.5",
  "isSubscribed": false,
  "lockedFields": ["targetDate", "projectedCurve"],
  "tip": "升级付费版解锁预测曲线和目标日期"
}
```

**付费用户响应包含额外字段：**

```json
{
  "targetDate": "2026-11-25",
  "projectedCurve": [
    { "date": "2026-06-24", "weight": 85.0 },
    { "date": "2026-07-01", "weight": 84.2 }
  ]
}
```

### POST /api/pay

将用户订阅状态升级为 paid。

**请求体：**

```json
{ "userId": "550e8400-e29b-41d4-a716-446655440000" }
```

**响应：**

```json
{ "success": true, "subscriptionStatus": "paid" }
```

## 健康算法

### BMR（基础代谢率）— Mifflin-St Jeor 公式

```
男性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 - 5 + 161
女性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 - 161
```

### TDEE（总日能量消耗）— 活动系数

| 活动等级 | 系数 | 描述 |
|----------|------|------|
| sedentary | 1.2 | 几乎不运动 |
| light | 1.375 | 每周 1-2 次 |
| moderate | 1.55 | 每周 3-4 次 |
| active | 1.725 | 每周 5-6 次 |
| very_active | 1.9 | 每天运动 |

### 每日热量目标

| 目标 | 调整量 |
|------|--------|
| lose_weight | TDEE - 500 kcal |
| maintain | TDEE ± 0 kcal |
| gain_muscle | TDEE + 300 kcal |

### 目标日期预测

```
天数 = |目标体重 - 当前体重| × 7700 kcal/kg ÷ |日热量调整量|
```

### BMI 分类

| BMI 范围 | 分类 |
|----------|------|
| < 18.5 | 偏瘦 |
| 18.5 - 24.9 | 正常 |
| 25 - 29.9 | 超重 |
| ≥ 30 | 肥胖 |

## 数据库

### Schema

3 张业务表、2 个枚举：

- **users** — 用户与订阅状态。id (UUID), subscription (free/paid), paidAt
- **assessments** — 测评数据。7 个核心字段（gender, goal, age, height, weight, targetWeight, activityLevel）+ metadata JSONB（21 个扩展字段）
- **calculation_results** — 计算结果。bmi, bmiCategory, bmr, tdee, dailyCalTarget, targetDate, projectedCurve (JSON)

所有表通过 userId 与 users 一对一关联。

### 初始化

```bash
# 生成 Prisma Client（输出到 src/generated/prisma）
npm run db:generate

# 推送 schema 到数据库
npm run db:push

# 或使用迁移
npx prisma migrate dev --name init
```

## 测试

```bash
# 运行全部测试
npm test

# 监听模式
npm run test:watch
```

### 测试文件

| 文件 | 类型 | 数量 | 说明 |
|------|------|------|------|
| `calculator.test.ts` | 单元测试 | 19 | BMI 计算、分类、BMR（男/女）、TDEE（5 级）、每日目标、预测日期、预测曲线、边界值 |
| `validation.test.ts` | 单元测试 | 59 | Step1-4 schema、discriminatedUnion、submit/pay schema、UUID 校验、边界值 |
| `assessment-api.test.ts` | 集成测试 | — | 需要运行服务器 + 数据库 |
| `results-auth.test.ts` | 集成测试 | — | 付费墙权限控制 |
| `pay-e2e.test.ts` | 端到端测试 | — | 完整支付流程 |

## cURL 示例

```bash
# 1. 创建用户并提交 Step 1
curl -X POST http://localhost:3000/api/assessment/step \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","step":1,"data":{"gender":"male","goal":"lose_weight"},"metadata":{"secondary_goals":["增强肌肉力量"],"deep_motivation":"health"}}'

# 2. 提交 Step 2（身体数据）
curl -X POST http://localhost:3000/api/assessment/step \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","step":2,"data":{"age":30,"height":175,"weight":85,"targetWeight":75},"metadata":{"body_self_image":"微胖"}}'

# 3. 提交 Step 3（运动习惯）
curl -X POST http://localhost:3000/api/assessment/step \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","step":3,"data":{"activityLevel":"moderate"}}'

# 4. 提交 Step 4 并完成评估
curl -X POST http://localhost:3000/api/assessment/step \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111","step":4,"metadata":{"sleep_quality":"7-8 小时","stress_level":"3-4 分"}}'

# 5. 提交计算
curl -X POST http://localhost:3000/api/assessment/submit \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111"}'

# 6. 获取结果（免费 - 敏感字段锁定）
curl "http://localhost:3000/api/results?userId=11111111-1111-1111-1111-111111111111"

# 7. 付费解锁
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{"userId":"11111111-1111-1111-1111-111111111111"}'

# 8. 获取完整结果（付费后）
curl "http://localhost:3000/api/results?userId=11111111-1111-1111-1111-111111111111"
```

## 问卷设计

详细问卷设计文档见 `docs/survey-design.md`。

**4 阶段 28 题：**

- **Phase 1** — 基本信息与目标（5 题）：性别、年龄、首要目标、次要目标、深层动机
- **Phase 2** — 身体数据与自我认知（8 题）：身高、体重、目标体重、体型自我评价、满意体型持续时间、体重变化模式、减重经历、身体限制筛查
- **Phase 3** — 运动习惯与体能水平（6 题）：运动频率、时长、强度、柔韧性自评、体能基准动作、重点改善部位
- **Phase 4** — 饮食模式与生活节奏（9 题）：饮食节奏、正餐分量、饮食结构、情绪化饮食、工作节奏、可用运动时间、饮水量、睡眠质量、压力水平

**交叉验证矩阵：** Phase 3-4 在运动量、体能水平、饮食控制、运动障碍、代谢健康 5 个维度设置自述题与客观锚点题的配对，用于检测用户自我感知偏差。

## 付费墙

- 免费用户：可查看 BMI、BMI 分类、BMR、TDEE、每日热量目标
- 锁定内容：目标达成日期、52 周体重预测曲线
- 解锁价格：¥9.9（模拟支付，调用 `/api/pay` 即可升级）
