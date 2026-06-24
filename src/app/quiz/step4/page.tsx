"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserId, saveStep, getProgress, submitAssessment } from "@/lib/api";

const MEAL_RHYTHMS = [
  "一日三餐规律进食",
  "一日两餐（如不吃早餐 / 过午不食）",
  "少食多餐（每日 4–6 小餐）",
  "不规律 — 饿了才吃，时间不固定",
  "经常跳过正餐，以零食代替",
];

const MEAL_PORTIONS = [
  "偏少 — 吃完不觉得很饱",
  "适中 — 吃饱但不撑",
  "偏多 — 经常吃到很饱或撑",
  "不太注意 — 凭感觉，没特别控制",
];

const DIET_STRUCTURES = [
  "主食/碳水（米饭、面条、面包、馒头等）",
  "肉类与蛋类",
  "蔬菜与水果",
  "豆制品与坚果",
  "奶制品",
  "加工食品与外卖",
  "甜食与含糖饮料",
];

const EMOTIONAL_TRIGGERS = [
  "压力大或焦虑时想吃东西",
  "无聊时无意识地吃零食",
  "社交场合 / 聚会控制不住",
  "看到好吃的就想尝，很难克制",
  "深夜饥饿 / 睡前想吃",
  "我基本能坚持自己的饮食计划",
];

const WORK_SCHEDULES = [
  "朝九晚五，久坐办公为主",
  "工作时间不固定（轮班 / 弹性）",
  "远程居家办公",
  "体力劳动或需长时间站立",
  "学生 / 自由职业，时间较灵活",
  "经常加班，几乎没有个人时间",
];

const AVAILABLE_TIMES = [
  "清晨（6:00–8:00）",
  "上午（8:00–12:00）",
  "午休（12:00–14:00）",
  "下午（14:00–17:00）",
  "傍晚（17:00–20:00）",
  "深夜（20:00–24:00）",
  "真的很难找到时间",
];

const WATER_INTAKES = [
  "少于 500ml（约 1–2 杯）",
  "500ml–1L（约 2–4 杯）",
  "1L–1.5L（约 4–6 杯）",
  "1.5L–2L（约 6–8 杯）",
  "2L 以上",
  "没注意过",
];

const SLEEP_QUALITIES = [
  "少于 5 小时，通常醒来很累",
  "5–6 小时，偶尔感觉睡眠不足",
  "6–7 小时，大部分时间精神不错",
  "7–8 小时，睡眠充足且质量好",
  "8 小时以上，精力充沛",
];

const STRESS_LEVELS = [
  "1–2 分 · 很轻松，没什么压力",
  "3–4 分 · 偶尔有压力，但能很好应对",
  "5–6 分 · 中等压力，有时影响心情",
  "7–8 分 · 压力较大，经常感到焦虑",
  "9–10 分 · 压力非常大，几乎不堪重负",
];

export default function Step4() {
  const router = useRouter();
  const [mealRhythm, setMealRhythm] = useState("");
  const [mealPortion, setMealPortion] = useState("");
  const [dietStructure, setDietStructure] = useState<string[]>([]);
  const [emotionalEating, setEmotionalEating] = useState<string[]>([]);
  const [workSchedule, setWorkSchedule] = useState("");
  const [availableTime, setAvailableTime] = useState("");
  const [waterIntake, setWaterIntake] = useState("");
  const [sleepQuality, setSleepQuality] = useState("");
  const [stressLevel, setStressLevel] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const restore = async () => {
      const uid = getUserId();
      try {
        const p = await getProgress(uid);
        if (p.metadata) {
          const m = p.metadata as Record<string, unknown>;
          if (m.meal_rhythm) setMealRhythm(m.meal_rhythm as string);
          if (m.meal_portion) setMealPortion(m.meal_portion as string);
          if (Array.isArray(m.diet_structure)) setDietStructure(m.diet_structure as string[]);
          if (Array.isArray(m.emotional_eating)) setEmotionalEating(m.emotional_eating as string[]);
          if (m.work_schedule) setWorkSchedule(m.work_schedule as string);
          if (m.available_time) setAvailableTime(m.available_time as string);
          if (m.water_intake) setWaterIntake(m.water_intake as string);
          if (m.sleep_quality) setSleepQuality(m.sleep_quality as string);
          if (m.stress_level) setStressLevel(m.stress_level as string);
        }
      } catch {}
    };
    restore();
  }, []);

  const toggleCapped = (
    item: string,
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    cap: number,
    exclusiveOption: string
  ) => {
    if (item === exclusiveOption) {
      setter([exclusiveOption]);
      return;
    }
    setter((prev) => {
      const clean = prev.filter((x) => x !== exclusiveOption);
      if (clean.includes(item)) return clean.filter((x) => x !== item);
      if (clean.length >= cap) return clean;
      return [...clean, item];
    });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!mealRhythm) errs.mealRhythm = "请选择饮食节奏";
    if (!mealPortion) errs.mealPortion = "请选择正餐分量";
    if (dietStructure.length === 0) errs.dietStructure = "请至少选择 1 项";
    if (emotionalEating.length === 0) errs.emotionalEating = "请至少选择 1 项";
    if (!workSchedule) errs.workSchedule = "请选择工作节奏";
    if (!availableTime) errs.availableTime = "请选择可用时间段";
    if (!waterIntake) errs.waterIntake = "请选择饮水量";
    if (!sleepQuality) errs.sleepQuality = "请选择睡眠质量";
    if (!stressLevel) errs.stressLevel = "请选择压力水平";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    const uid = getUserId();
    await saveStep(uid, 4, {},
      {
        meal_rhythm: mealRhythm,
        meal_portion: mealPortion,
        diet_structure: dietStructure,
        emotional_eating: emotionalEating,
        work_schedule: workSchedule,
        available_time: availableTime,
        water_intake: waterIntake,
        sleep_quality: sleepQuality,
        stress_level: stressLevel,
      }
    );
    await submitAssessment(uid);
    setSaving(false);
    router.push("/quiz/results");
  };

  const btnClass = (selected: boolean) =>
    `w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
      selected ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
    }`;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1">生活方式</h2>
      <p className="text-sm text-gray-500 mb-8">最后一步，了解你的生活习惯</p>

      {/* Q20: Meal Rhythm */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          以下哪项最能描述您的日常饮食节奏？
        </label>
        <div className="space-y-2">
          {MEAL_RHYTHMS.map((r) => (
            <button key={r} onClick={() => setMealRhythm(r)}
              className={btnClass(mealRhythm === r)}>{r}</button>
          ))}
        </div>
        {errors.mealRhythm && <p className="text-xs text-red-500 mt-1">{errors.mealRhythm}</p>}
      </div>

      {/* Q21: Meal Portion */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您通常如何描述自己一顿正餐的分量？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MEAL_PORTIONS.map((p) => (
            <button key={p} onClick={() => setMealPortion(p)}
              className={btnClass(mealPortion === p)}>{p}</button>
          ))}
        </div>
        {errors.mealPortion && <p className="text-xs text-red-500 mt-1">{errors.mealPortion}</p>}
      </div>

      {/* Q22: Diet Structure (max 2) */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          在您的日常饮食中，以下哪类食物占比较大？（最多选 2 项）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DIET_STRUCTURES.map((d) => (
            <button key={d} onClick={() => toggleCapped(d, dietStructure, setDietStructure, 2, "")}
              className={btnClass(dietStructure.includes(d))}>
              {dietStructure.includes(d) && "✓ "}{d}
            </button>
          ))}
        </div>
        {errors.dietStructure && <p className="text-xs text-red-500 mt-1">{errors.dietStructure}</p>}
      </div>

      {/* Q23: Emotional Eating (max 2) */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          以下哪种情况最常导致您偏离健康饮食计划？（最多选 2 项）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EMOTIONAL_TRIGGERS.map((e) => (
            <button key={e} onClick={() => toggleCapped(e, emotionalEating, setEmotionalEating, 2, "我基本能坚持自己的饮食计划")}
              className={btnClass(emotionalEating.includes(e))}>
              {emotionalEating.includes(e) && "✓ "}{e}
            </button>
          ))}
        </div>
        {errors.emotionalEating && <p className="text-xs text-red-500 mt-1">{errors.emotionalEating}</p>}
      </div>

      {/* Q24: Work Schedule */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您的工作 / 学习日常节奏是？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {WORK_SCHEDULES.map((w) => (
            <button key={w} onClick={() => setWorkSchedule(w)}
              className={btnClass(workSchedule === w)}>{w}</button>
          ))}
        </div>
        {errors.workSchedule && <p className="text-xs text-red-500 mt-1">{errors.workSchedule}</p>}
      </div>

      {/* Q25: Available Exercise Time */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          一天中哪个时间段您最有可能抽出 20–30 分钟进行运动？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {AVAILABLE_TIMES.map((t) => (
            <button key={t} onClick={() => setAvailableTime(t)}
              className={btnClass(availableTime === t)}>{t}</button>
          ))}
        </div>
        {errors.availableTime && <p className="text-xs text-red-500 mt-1">{errors.availableTime}</p>}
      </div>

      {/* Q26: Water Intake */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您每天的饮水量大约是？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {WATER_INTAKES.map((w) => (
            <button key={w} onClick={() => setWaterIntake(w)}
              className={btnClass(waterIntake === w)}>{w}</button>
          ))}
        </div>
        {errors.waterIntake && <p className="text-xs text-red-500 mt-1">{errors.waterIntake}</p>}
      </div>

      {/* Q27: Sleep Quality */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          过去一周，您平均每天睡多少小时？醒来后是否感觉休息充分？
        </label>
        <div className="space-y-2">
          {SLEEP_QUALITIES.map((s) => (
            <button key={s} onClick={() => setSleepQuality(s)}
              className={btnClass(sleepQuality === s)}>{s}</button>
          ))}
        </div>
        {errors.sleepQuality && <p className="text-xs text-red-500 mt-1">{errors.sleepQuality}</p>}
      </div>

      {/* Q28: Stress Level */}
      <div className="mb-10">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          过去一个月，您平均感受到多大的压力？
        </label>
        <div className="space-y-2">
          {STRESS_LEVELS.map((s) => (
            <button key={s} onClick={() => setStressLevel(s)}
              className={btnClass(stressLevel === s)}>{s}</button>
          ))}
        </div>
        {errors.stressLevel && <p className="text-xs text-red-500 mt-1">{errors.stressLevel}</p>}
      </div>

      <div className="flex gap-3">
        <button onClick={() => router.push("/quiz/step3")}
          className="px-6 py-4 rounded-2xl border-2 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-all">
          ← 上一步
        </button>
        <button onClick={handleSubmit} disabled={saving}
          className="flex-1 py-4 rounded-2xl font-semibold text-lg bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600 active:scale-[0.98] transition-all">
          {saving ? "计算中..." : "查看结果 →"}
        </button>
      </div>
    </div>
  );
}
