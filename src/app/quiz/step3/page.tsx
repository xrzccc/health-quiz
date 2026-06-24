"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserId, saveStep, getProgress } from "@/lib/api";

const FREQUENCIES = [
  { value: "sedentary", label: "几乎没有（0 次）" },
  { value: "light", label: "偶尔（每周 1 次）" },
  { value: "light_2", label: "少量（每周 2 次）" },
  { value: "moderate", label: "规律（每周 3–4 次）" },
  { value: "active", label: "频繁（每周 5–6 次）" },
  { value: "very_active", label: "每天（每周 7 次及以上）" },
];

const DURATIONS = [
  "少于 15 分钟",
  "15–30 分钟",
  "30–45 分钟",
  "45–60 分钟",
  "60 分钟以上",
];

const INTENSITIES = [
  { value: "light", label: "很轻松 — 基本不流汗，可以边运动边聊天" },
  { value: "moderate", label: "适中 — 微微出汗，呼吸加快但能说话" },
  { value: "hard", label: "较累 — 大量出汗，说话有些困难" },
  { value: "very_hard", label: "非常累 — 大汗淋漓，无法正常说话" },
];

const FLEXIBILITY = [
  "非常僵硬 — 弯腰碰不到脚踝",
  "一般 — 能做基本的伸展动作",
  "较好 — 能轻松完成大多数拉伸",
  "非常好 — 可以做劈叉等高柔韧动作",
];

const BENCHMARKS = [
  "标准俯卧撑 10 个以上",
  "平板支撑 60 秒以上",
  "徒手深蹲 30 个以上",
  "仰卧起坐 30 个以上",
  "开合跳 50 个以上",
  "以上都做不到",
];

const TARGET_AREAS = [
  "腹部/核心",
  "臀部与大腿",
  "手臂与肩部",
  "背部",
  "胸部",
  "全身均衡发展",
];

export default function Step3() {
  const router = useRouter();
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");
  const [intensity, setIntensity] = useState("");
  const [flexibility, setFlexibility] = useState("");
  const [benchmarks, setBenchmarks] = useState<string[]>([]);
  const [targetAreas, setTargetAreas] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const restore = async () => {
      const uid = getUserId();
      try {
        const p = await getProgress(uid);
        if (p.data?.activityLevel) {
          const al = p.data.activityLevel as string;
          // Reverse-map activity level to frequency display value
          const freq = FREQUENCIES.find((f) => f.value === al);
          setFrequency(freq ? al : "");
        }
        if (p.metadata) {
          const m = p.metadata as Record<string, unknown>;
          if (m.exercise_duration) setDuration(m.exercise_duration as string);
          if (m.exercise_intensity) setIntensity(m.exercise_intensity as string);
          if (m.flexibility_self) setFlexibility(m.flexibility_self as string);
          if (Array.isArray(m.physical_benchmarks)) setBenchmarks(m.physical_benchmarks as string[]);
          if (Array.isArray(m.target_areas)) setTargetAreas(m.target_areas as string[]);
        }
      } catch {}
    };
    restore();
  }, []);

  const toggleBenchmark = (item: string) => {
    if (item === "以上都做不到") {
      setBenchmarks(["以上都做不到"]);
      return;
    }
    setBenchmarks((prev) => {
      const clean = prev.filter((b) => b !== "以上都做不到");
      return clean.includes(item) ? clean.filter((b) => b !== item) : [...clean, item];
    });
  };

  const toggleTargetArea = (item: string) => {
    if (item === "全身均衡发展") {
      setTargetAreas(["全身均衡发展"]);
      return;
    }
    setTargetAreas((prev) => {
      const clean = prev.filter((a) => a !== "全身均衡发展");
      return clean.includes(item) ? clean.filter((a) => a !== item) : [...clean, item];
    });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!frequency) errs.frequency = "请选择运动频率";
    if (!duration) errs.duration = "请选择运动时长";
    if (!intensity) errs.intensity = "请选择运动强度";
    if (!flexibility) errs.flexibility = "请选择柔韧性";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Map frequency display value to API activityLevel
  const mapToActivityLevel = (freq: string): string => {
    if (freq === "light_2") return "light";
    return freq;
  };

  const handleContinue = async () => {
    if (!validate()) return;
    setSaving(true);
    const uid = getUserId();
    await saveStep(uid, 3,
      { activityLevel: mapToActivityLevel(frequency) },
      {
        exercise_duration: duration,
        exercise_intensity: intensity,
        flexibility_self: flexibility,
        physical_benchmarks: benchmarks,
        target_areas: targetAreas,
      }
    );
    setSaving(false);
    router.push("/quiz/step4");
  };

  const btnClass = (selected: boolean) =>
    `w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
      selected ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
    }`;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1">运动习惯</h2>
      <p className="text-sm text-gray-500 mb-8">了解你的运动模式，制定合理计划</p>

      {/* Q14: Exercise Frequency */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您目前每周进行几次有计划的运动锻炼？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FREQUENCIES.map((f) => (
            <button key={f.value} onClick={() => setFrequency(f.value)}
              className={btnClass(frequency === f.value)}>{f.label}</button>
          ))}
        </div>
        {errors.frequency && <p className="text-xs text-red-500 mt-1">{errors.frequency}</p>}
      </div>

      {/* Q15: Exercise Duration */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您每次运动锻炼的平均时长是多久？
        </label>
        <div className="space-y-2">
          {DURATIONS.map((d) => (
            <button key={d} onClick={() => setDuration(d)}
              className={btnClass(duration === d)}>{d}</button>
          ))}
        </div>
        {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}
      </div>

      {/* Q16: Exercise Intensity */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您运动时通常达到怎样的强度？
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {INTENSITIES.map((i) => (
            <button key={i.value} onClick={() => setIntensity(i.value)}
              className={btnClass(intensity === i.value)}>
              <div className="text-xs leading-relaxed">{i.label}</div>
            </button>
          ))}
        </div>
        {errors.intensity && <p className="text-xs text-red-500 mt-1">{errors.intensity}</p>}
      </div>

      {/* Q17: Flexibility */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您如何评价自己目前的身体柔韧性？
        </label>
        <div className="space-y-2">
          {FLEXIBILITY.map((f) => (
            <button key={f} onClick={() => setFlexibility(f)}
              className={btnClass(flexibility === f)}>{f}</button>
          ))}
        </div>
        {errors.flexibility && <p className="text-xs text-red-500 mt-1">{errors.flexibility}</p>}
      </div>

      {/* Q18: Physical Benchmarks */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您能连续完成以下哪个动作？（可多选）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {BENCHMARKS.map((b) => (
            <button key={b} onClick={() => toggleBenchmark(b)}
              className={btnClass(benchmarks.includes(b))}>
              {benchmarks.includes(b) && "✓ "}{b}
            </button>
          ))}
        </div>
      </div>

      {/* Q19: Target Areas */}
      <div className="mb-10">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          您是否有特别希望重点锻炼或改善的身体部位？（可多选）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {TARGET_AREAS.map((a) => (
            <button key={a} onClick={() => toggleTargetArea(a)}
              className={btnClass(targetAreas.includes(a))}>
              {targetAreas.includes(a) && "✓ "}{a}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => router.push("/quiz/step2")}
          className="px-6 py-4 rounded-2xl border-2 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-all">
          ← 上一步
        </button>
        <button onClick={handleContinue} disabled={saving}
          className="flex-1 py-4 rounded-2xl font-semibold text-lg bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600 active:scale-[0.98] transition-all">
          {saving ? "保存中..." : "继续 →"}
        </button>
      </div>
    </div>
  );
}
