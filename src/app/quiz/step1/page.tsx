"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserId, saveStep, getProgress } from "@/lib/api";

const GOALS = [
  { value: "lose_weight", label: "健康减重，降低体脂率", desc: "科学减脂，不反弹" },
  { value: "maintain", label: "维持体重，提升健康水平", desc: "保持现状，优化体能" },
  { value: "gain_muscle", label: "增肌塑形，增加肌肉量", desc: "雕刻线条，增强力量" },
];

const SECONDARY_GOALS = [
  "增强肌肉力量与耐力",
  "改善体型线条与体态",
  "提升身体柔韧性与灵活性",
  "减轻日常压力，改善睡眠质量",
  "提升整体精力与体能",
  "改善饮食习惯与营养结构",
];

const DEEP_MOTIVATIONS = [
  { value: "look", label: "想穿上喜欢的衣服，拍照更好看" },
  { value: "family", label: "想更有精力陪伴家人和孩子" },
  { value: "confidence", label: "想让自己更自信，改变别人看我的眼光" },
  { value: "health", label: "担心健康问题，医生建议我改变" },
  { value: "milestone", label: "正在经历人生重要时刻（婚礼、旅行等）" },
  { value: "prove", label: "想证明自己能做到，给自己一个交代" },
];

export default function Step1() {
  const router = useRouter();
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [goal, setGoal] = useState("");
  const [secondaryGoals, setSecondaryGoals] = useState<string[]>([]);
  const [deepMotivation, setDeepMotivation] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const restore = async () => {
      const uid = getUserId();
      try {
        const p = await getProgress(uid);
        if (p.data) {
          if (p.data.gender) setGender(p.data.gender as string);
          if (p.data.age) setAge(String(p.data.age));
          if (p.data.goal) setGoal(p.data.goal as string);
        }
        if (p.metadata) {
          const m = p.metadata as Record<string, unknown>;
          if (Array.isArray(m.secondary_goals)) setSecondaryGoals(m.secondary_goals as string[]);
          if (m.deep_motivation) setDeepMotivation(m.deep_motivation as string);
        }
      } catch {}
    };
    restore();
  }, []);

  const toggleSecondary = (item: string) => {
    setSecondaryGoals((prev) =>
      prev.includes(item) ? prev.filter((g) => g !== item) : [...prev, item]
    );
  };

  const handleContinue = async () => {
    if (!gender || !age || !goal) return;
    setSaving(true);
    const uid = getUserId();
    await saveStep(uid, 1, { gender, goal, age: parseInt(age) }, {
      secondary_goals: secondaryGoals,
      deep_motivation: deepMotivation,
    });
    setSaving(false);
    router.push("/quiz/step2");
  };

  const canContinue = gender && age && goal;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1">基本信息</h2>
      <p className="text-sm text-gray-500 mb-8">告诉我们关于你的基本情况</p>

      {/* Gender */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">您的生理性别？</label>
        <div className="grid grid-cols-2 gap-3">
          {["male", "female"].map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                gender === g
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              <span className="text-lg">{g === "male" ? "♂" : "♀"}</span>{" "}
              {g === "male" ? "男性" : "女性"}
            </button>
          ))}
        </div>
      </div>

      {/* Age */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">您的年龄范围？</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            { label: "18–25 岁", val: "22" },
            { label: "26–35 岁", val: "30" },
            { label: "36–45 岁", val: "40" },
            { label: "46–55 岁", val: "50" },
            { label: "56 岁及以上", val: "60" },
          ].map((a) => (
            <button
              key={a.val}
              onClick={() => setAge(a.val)}
              className={`p-3 rounded-xl border-2 text-center transition-all ${
                age === a.val
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Goal */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">首要目标？</label>
        <div className="space-y-2">
          {GOALS.map((g) => (
            <button
              key={g.value}
              onClick={() => setGoal(g.value)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                goal === g.value
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="font-medium text-gray-800">{g.label}</div>
              <div className="text-sm text-gray-500">{g.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Goals */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          还希望改善哪些方面？（可多选）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SECONDARY_GOALS.map((item) => (
            <button
              key={item}
              onClick={() => toggleSecondary(item)}
              className={`p-3 rounded-xl border-2 text-left text-sm transition-all ${
                secondaryGoals.includes(item)
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              {secondaryGoals.includes(item) && "✓ "}
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Deep Motivation */}
      <div className="mb-10">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          这次改变最核心的原因是什么？
        </label>
        <div className="space-y-2">
          {DEEP_MOTIVATIONS.map((m) => (
            <button
              key={m.value}
              onClick={() => setDeepMotivation(m.value)}
              className={`w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
                deepMotivation === m.value
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Continue */}
      <button
        onClick={handleContinue}
        disabled={!canContinue || saving}
        className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
          canContinue
            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600 active:scale-[0.98]"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        {saving ? "保存中..." : "继续 →"}
      </button>
    </div>
  );
}
