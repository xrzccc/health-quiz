"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserId, saveStep, getProgress } from "@/lib/api";

const BODY_IMAGES = ["偏瘦", "匀称", "微胖", "明显超重"];
const SHAPE_DURATIONS = ["从未真正满意过", "少于 6 个月", "6 个月 – 1 年", "1–3 年", "3 年以上"];
const WEIGHT_PATTERNS = [
  { value: "easy_both", label: "增重容易，减重也容易", sub: "体重波动较大" },
  { value: "easy_gain_hard_lose", label: "增重容易，减重困难", sub: "体重长期偏高" },
  { value: "hard_both", label: "增重困难，减重也困难", sub: "体重相对稳定" },
  { value: "hard_gain_easy_lose", label: "增重困难，减重容易", sub: "体质偏瘦" },
];
const PAST_ATTEMPTS = [
  "没认真尝试过，这是第一次",
  "尝试过 1–2 次，但没有明显效果",
  "尝试过 1–2 次，效果不错但反弹了",
  "尝试过 3 次以上，每次效果都不持久",
  "尝试过多次，目前仍在坚持中",
];
const LIMITATIONS = [
  "膝盖、脚踝或髋关节问题",
  "腰部、颈椎或背部问题",
  "肩部或手腕旧伤",
  "高血压或心脏相关问题",
  "哮喘或呼吸系统问题",
  "孕期或产后恢复期",
  "以上都没有，身体状况良好",
];

export default function Step2() {
  const router = useRouter();
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [bodyImage, setBodyImage] = useState("");
  const [shapeDuration, setShapeDuration] = useState("");
  const [weightPattern, setWeightPattern] = useState("");
  const [pastAttempts, setPastAttempts] = useState("");
  const [limitations, setLimitations] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const restore = async () => {
      const uid = getUserId();
      try {
        const p = await getProgress(uid);
        if (p.data) {
          if (p.data.height) setHeight(p.data.height as string);
          if (p.data.weight) setWeight(p.data.weight as string);
          if (p.data.targetWeight) setTargetWeight(p.data.targetWeight as string);
        }
        if (p.metadata) {
          const m = p.metadata as Record<string, unknown>;
          if (m.body_self_image) setBodyImage(m.body_self_image as string);
          if (m.best_shape_duration) setShapeDuration(m.best_shape_duration as string);
          if (m.weight_pattern) setWeightPattern(m.weight_pattern as string);
          if (m.past_attempts) setPastAttempts(m.past_attempts as string);
          if (Array.isArray(m.physical_limitations)) setLimitations(m.physical_limitations as string[]);
        }
      } catch {}
    };
    restore();
  }, []);

  const toggleLimitation = (item: string) => {
    if (item === "以上都没有，身体状况良好") {
      setLimitations(["以上都没有，身体状况良好"]);
      return;
    }
    setLimitations((prev) => {
      const clean = prev.filter((l) => l !== "以上都没有，身体状况良好");
      return clean.includes(item) ? clean.filter((l) => l !== item) : [...clean, item];
    });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const tw = parseFloat(targetWeight);
    if (!height || isNaN(h) || h < 100 || h > 250) errs.height = "身高需在 100–250cm 之间";
    if (!weight || isNaN(w) || w < 25 || w > 300) errs.weight = "体重需在 25–300kg 之间";
    if (!targetWeight || isNaN(tw) || tw < 25 || tw > 300) errs.targetWeight = "目标体重需在 25–300kg 之间";
    if (!bodyImage) errs.bodyImage = "请选择";
    if (!shapeDuration) errs.shapeDuration = "请选择";
    if (!weightPattern) errs.weightPattern = "请选择";
    if (!pastAttempts) errs.pastAttempts = "请选择";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = async () => {
    if (!validate()) return;
    setSaving(true);
    const uid = getUserId();
    await saveStep(uid, 2,
      { age: 0, height: parseFloat(height), weight: parseFloat(weight), targetWeight: parseFloat(targetWeight) },
      {
        body_self_image: bodyImage,
        best_shape_duration: shapeDuration,
        weight_pattern: weightPattern,
        past_attempts: pastAttempts,
        physical_limitations: limitations,
      }
    );
    setSaving(false);
    router.push("/quiz/step3");
  };

  const inputClass = (field: string) =>
    `w-full p-3 rounded-xl border-2 text-lg text-center transition-all ${
      errors[field] ? "border-red-300 bg-red-50" : "border-gray-200 focus:border-emerald-500"
    }`;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1">身体数据</h2>
      <p className="text-sm text-gray-500 mb-8">准确的数据能让计算结果更精准</p>

      {/* Height, Weight, Target Weight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">身高 (cm)</label>
          <input type="number" value={height} onChange={(e) => setHeight(e.target.value)}
            placeholder="175" className={inputClass("height")} />
          {errors.height && <p className="text-xs text-red-500 mt-1">{errors.height}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">当前体重 (kg)</label>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
            placeholder="85" step="0.1" className={inputClass("weight")} />
          {errors.weight && <p className="text-xs text-red-500 mt-1">{errors.weight}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">目标体重 (kg)</label>
          <input type="number" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)}
            placeholder="75" step="0.1" className={inputClass("targetWeight")} />
          {errors.targetWeight && <p className="text-xs text-red-500 mt-1">{errors.targetWeight}</p>}
        </div>
      </div>

      {/* Body Self-Image */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">您如何描述当前的体型？</label>
        <div className="grid grid-cols-2 gap-2">
          {BODY_IMAGES.map((b) => (
            <button key={b} onClick={() => setBodyImage(b)}
              className={`p-3 rounded-xl border-2 text-sm transition-all ${
                bodyImage === b ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
              }`}>{b}</button>
          ))}
        </div>
        {errors.bodyImage && <p className="text-xs text-red-500 mt-1">{errors.bodyImage}</p>}
      </div>

      {/* Shape Duration */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">保持满意体型最久多久？</label>
        <div className="space-y-2">
          {SHAPE_DURATIONS.map((s) => (
            <button key={s} onClick={() => setShapeDuration(s)}
              className={`w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
                shapeDuration === s ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
              }`}>{s}</button>
          ))}
        </div>
      </div>

      {/* Weight Pattern */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">体重变化模式？</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {WEIGHT_PATTERNS.map((w) => (
            <button key={w.value} onClick={() => setWeightPattern(w.value)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                weightPattern === w.value ? "border-emerald-500 bg-emerald-50" : "border-gray-200"
              }`}>
              <div className="text-sm font-medium text-gray-800">{w.label}</div>
              <div className="text-xs text-gray-500">{w.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Past Attempts */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">过去 3 年减重/塑形经历？</label>
        <div className="space-y-2">
          {PAST_ATTEMPTS.map((a) => (
            <button key={a} onClick={() => setPastAttempts(a)}
              className={`w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
                pastAttempts === a ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
              }`}>{a}</button>
          ))}
        </div>
      </div>

      {/* Physical Limitations */}
      <div className="mb-10">
        <label className="block text-sm font-medium text-gray-700 mb-3">身体情况（可多选）</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {LIMITATIONS.map((l) => (
            <button key={l} onClick={() => toggleLimitation(l)}
              className={`p-3 rounded-xl border-2 text-left text-sm transition-all ${
                limitations.includes(l) ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"
              }`}>
              {limitations.includes(l) && "✓ "}{l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => router.push("/quiz/step1")}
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
