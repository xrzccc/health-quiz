# 数据库 Schema 图

## 实体关系图 (ERD)

```
┌─────────────────────────────────┐
│             users               │
├─────────────────────────────────┤
│ id            UUID       PK     │◄──────────┐
│ subscription  enum (free/paid)  │           │
│ paidAt        DateTime?         │           │
│ createdAt     DateTime          │           │
│ updatedAt     DateTime          │           │
└──────┬──────────────────────────┘           │
       │                                      │
       │ 1:1                                  │ 1:1
       │                                      │
       ▼                                      │
┌─────────────────────────────────┐           │
│          assessments            │           │
├─────────────────────────────────┤           │
│ id            UUID       PK     │           │
│ userId        UUID       FK UNQ ├───────────┤
│ gender        String?           │           │
│ goal          String?           │           │
│ age           Int?              │           │
│ height        Decimal(5,1)?     │           │
│ weight        Decimal(5,1)?     │           │
│ targetWeight  Decimal(5,1)?     │           │
│ activityLevel String?           │           │
│ metadata      JSON?             │  ← 21 个扩展字段
│ currentStep   Int (0-4)        │           │
│ status        enum (in_progress│           │
│               /completed)      │           │
│ createdAt     DateTime          │           │
│ updatedAt     DateTime          │           │
└─────────────────────────────────┘           │
                                              │
                                              │
┌─────────────────────────────────┐           │
│      calculation_results        │           │
├─────────────────────────────────┤           │
│ id            UUID       PK     │           │
│ userId        UUID       FK UNQ ├───────────┘
│ bmi           Decimal(5,1)?     │
│ bmiCategory   String?           │  ← 偏瘦/正常/超重/肥胖
│ bmr           Decimal(7,1)?     │  ← kcal/天
│ tdee          Decimal(7,1)?     │  ← kcal/天
│ dailyCalTarget Decimal(7,1)?    │  ← kcal/天
│ targetDate    Date?             │  ← 预计达成日期
│ projectedCurve JSON?            │  ← [{date, weight}, ...] × 52
│ createdAt     DateTime          │
│ updatedAt     DateTime          │
└─────────────────────────────────┘
```

## 关系

| 关系 | 类型 | 说明 |
|------|------|------|
| users → assessments | 1:1 | 每个用户一条测评记录 |
| users → calculation_results | 1:1 | 每个用户一条计算结果 |

## assessments.metadata JSONB 结构

```json
{
  // Phase 1
  "secondary_goals": ["增强肌肉力量"],
  "deep_motivation": "health",

  // Phase 2
  "body_self_image": "微胖",
  "best_shape_duration": "6 个月 – 1 年",
  "weight_pattern": "easy_gain_hard_lose",
  "past_attempts": "尝试过 1–2 次，效果不错但反弹了",
  "physical_limitations": ["以上都没有"],

  // Phase 3
  "exercise_duration": "30–45 分钟",
  "exercise_intensity": "moderate",
  "flexibility_self": "一般",
  "physical_benchmarks": ["平板支撑 60 秒以上"],
  "target_areas": ["腹部/核心"],

  // Phase 4
  "meal_rhythm": "一日三餐规律进食",
  "meal_portion": "适中",
  "diet_structure": ["蔬菜与水果", "肉类与蛋类"],
  "emotional_eating": ["压力大或焦虑时想吃东西"],
  "work_schedule": "朝九晚五，久坐办公为主",
  "available_time": "傍晚（17:00–20:00）",
  "water_intake": "1L–1.5L",
  "sleep_quality": "6–7 小时，大部分时间精神不错",
  "stress_level": "5–6 分"
}
```

## 数据流

```
用户填写问卷                   提交评估                获取结果
┌──────────┐    POST /step   ┌──────────┐   GET /results   ┌──────────┐
│ Step1-4  │ ───────────────→│ submit   │─────────────────→│ results  │
│ (前端)    │   metadata合并  │ (计算)    │  付费墙过滤       │ (展示)    │
└──────────┘                 └──────────┘                  └──────────┘
                                   │
                                   ▼
                             calculator.ts
                             ├─ BMI  = weight / (height/100)²
                             ├─ BMR  = Mifflin-St Jeor
                             ├─ TDEE = BMR × activity_multiplier
                             ├─ dailyCalTarget = TDEE + goal_adjustment
                             ├─ targetDate = today + Δweight × 7700 / deficit
                             └─ projectedCurve = 52-week prediction
```
