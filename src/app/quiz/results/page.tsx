"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUserId, getResults, pay, CalculationResult } from "@/lib/api";

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      const uid = getUserId();
      try {
        const r = await getResults(uid);
        setResults(r);
      } catch {
        setError("加载结果失败，请返回重试");
      }
      setLoading(false);
    };
    fetchResults();
  }, []);

  const handlePay = async () => {
    setPaying(true);
    const uid = getUserId();
    try {
      const res = await pay(uid);
      if (res.success) {
        const r = await getResults(uid);
        setResults(r);
      }
    } catch {
      setError("支付失败，请稍后重试");
    }
    setPaying(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400 text-sm">正在计算你的健康报告...</p>
        </div>
      </div>
    );
  }

  if (error || !results) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-red-500 mb-4">{error || "结果不可用"}</p>
        <button onClick={() => router.push("/quiz")}
          className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-medium">
          重新开始
        </button>
      </div>
    );
  }

  const locked = !results.isSubscribed;
  const lockedFields = results.lockedFields || [];

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h2 className="text-xl font-bold text-gray-900 mb-1">你的健康报告</h2>
      <p className="text-sm text-gray-500 mb-8">基于 Mifflin-St Jeor 公式的科学计算</p>

      {/* BMI Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">身体质量指数 (BMI)</p>
            <p className="text-3xl font-bold text-gray-900">{results.bmi}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            results.bmiCategory === "正常"
              ? "bg-emerald-100 text-emerald-700"
              : results.bmiCategory === "偏瘦"
              ? "bg-blue-100 text-blue-700"
              : results.bmiCategory === "超重"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-red-100 text-red-700"
          }`}>
            {results.bmiCategory}
          </span>
        </div>
      </div>

      {/* BMR & TDEE */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 mb-1">基础代谢 (BMR)</p>
          <p className="text-2xl font-bold text-gray-900">{results.bmr} <span className="text-sm font-normal text-gray-500">kcal/天</span></p>
          <p className="text-xs text-gray-400 mt-1">静息状态消耗热量</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 mb-1">总消耗 (TDEE)</p>
          <p className="text-2xl font-bold text-gray-900">{results.tdee} <span className="text-sm font-normal text-gray-500">kcal/天</span></p>
          <p className="text-xs text-gray-400 mt-1">含运动消耗热量</p>
        </div>
      </div>

      {/* Daily Cal Target */}
      <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5 mb-6">
        <p className="text-sm text-emerald-700 mb-1">建议每日摄入目标</p>
        <p className="text-3xl font-bold text-emerald-700">{results.dailyCalTarget} <span className="text-lg font-normal">kcal</span></p>
        <p className="text-xs text-emerald-600 mt-1">每天坚持此热量目标，即可达到你的理想体型</p>
      </div>

      {/* Locked: Target Date */}
      {locked && lockedFields.includes("targetDate") && (
        <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5 mb-4 relative overflow-hidden">
          <div className="blur-sm select-none">
            <p className="text-sm text-gray-500 mb-1">预计达成目标日期</p>
            <p className="text-2xl font-bold text-gray-900">2026-12-25</p>
            <p className="text-xs text-gray-400 mt-1">约 184 天</p>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60">
            <p className="text-sm font-medium text-gray-700 mb-2">🔒 解锁查看完整报告</p>
          </div>
        </div>
      )}

      {/* Locked: Projected Curve */}
      {locked && lockedFields.includes("projectedCurve") && (
        <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5 mb-6 relative overflow-hidden">
          <div className="blur-sm select-none">
            <p className="text-sm text-gray-500 mb-3">体重预测曲线（52 周）</p>
            <div className="h-40 bg-gray-200 rounded-lg" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60">
            <p className="text-sm font-medium text-gray-700 mb-2">📈 解锁查看 52 周预测曲线</p>
          </div>
        </div>
      )}

      {/* Unlocked: Full Results */}
      {!locked && results.targetDate && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
          <p className="text-sm text-gray-500 mb-1">预计达成目标日期</p>
          <p className="text-2xl font-bold text-gray-900">{results.targetDate}</p>
          <p className="text-xs text-gray-400 mt-1">
            {(() => {
              const days = Math.ceil((new Date(results.targetDate).getTime() - Date.now()) / 86400000);
              return `约 ${days} 天`;
            })()}
          </p>
        </div>
      )}

      {!locked && results.projectedCurve && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <p className="text-sm text-gray-500 mb-4">体重预测曲线（52 周）</p>
          <ProjectedCurveChart data={results.projectedCurve} />
        </div>
      )}

      {/* Pay Button */}
      {locked && (
        <div className="mb-6 text-center">
          <button onClick={handlePay} disabled={paying}
            className="w-full py-4 rounded-2xl font-semibold text-lg bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-lg shadow-amber-200 hover:from-amber-500 hover:to-amber-600 active:scale-[0.98] transition-all">
            {paying ? "处理中..." : "解锁完整报告 · ¥9.9"}
          </button>
          <p className="text-xs text-gray-400 mt-2">一次购买，永久解锁</p>
        </div>
      )}

      {!locked && (
        <div className="text-center mb-6">
          <span className="inline-block px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
            ✓ 已解锁完整版
          </span>
        </div>
      )}

      {/* Tip */}
      {results.tip && (
        <div className="bg-blue-50 rounded-2xl border border-blue-100 p-5 mb-6">
          <p className="text-sm font-medium text-blue-700 mb-1">健康小贴士</p>
          <p className="text-sm text-blue-600">{results.tip}</p>
        </div>
      )}

      <button onClick={() => router.push("/")}
        className="w-full py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-all">
        返回首页
      </button>
    </div>
  );
}

function ProjectedCurveChart({ data }: { data: Array<{ date: string; weight: number }> }) {
  if (!data.length) return null;

  const minWeight = Math.min(...data.map((d) => d.weight)) - 1;
  const maxWeight = Math.max(...data.map((d) => d.weight)) + 1;
  const range = maxWeight - minWeight || 1;
  const pad = 40;
  const w = 600;
  const h = 220;

  const xs = data.map((_, i) => pad + (i / Math.max(data.length - 1, 1)) * (w - pad * 2));
  const ys = data.map((d) => h - pad - ((d.weight - minWeight) / range) * (h - pad * 2));

  const startWeight = data[0].weight;
  const endWeight = data[data.length - 1].weight;
  const trend = endWeight < startWeight ? "下降" : endWeight > startWeight ? "上升" : "稳定";
  const trendColor = trend === "下降" ? "text-emerald-600" : trend === "上升" ? "text-blue-600" : "text-gray-600";

  const viewBoxW = Math.min(w, 600);
  const scale = viewBoxW / w;
  const scaledPad = pad * scale;
  const scaledH = h * scale;

  return (
    <div className="overflow-x-auto">
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-sm font-medium ${trendColor}`}>趋势: {trend}</span>
        <span className="text-xs text-gray-400">{data[0].weight.toFixed(1)} → {endWeight.toFixed(1)} kg</span>
      </div>
      <svg viewBox={`0 0 ${viewBoxW} ${scaledH}`} className="w-full" style={{ maxHeight: 240 }}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = scaledH - scaledPad - frac * (scaledH - scaledPad * 2);
          return (
            <g key={frac}>
              <line x1={scaledPad} y1={y} x2={viewBoxW - scaledPad} y2={y}
                stroke="#e5e7eb" strokeWidth={0.5} />
              <text x={scaledPad - 6} y={y + 4} textAnchor="end" fontSize={9} fill="#9ca3af">
                {(minWeight + frac * range).toFixed(1)}
              </text>
            </g>
          );
        })}
        {/* Data line */}
        <polyline
          points={data.map((_, i) => `${xs[i] * scale},${ys[i] * scale}`).join(" ")}
          fill="none" stroke="#10b981" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        />
        {/* Data dots (sparse) */}
        {data.filter((_, i) => i % 4 === 0 || i === data.length - 1).map((d, i) => {
          const idx = data.indexOf(d);
          return (
            <circle key={i} cx={xs[idx] * scale} cy={ys[idx] * scale} r={2.5} fill="#10b981" />
          );
        })}
        {/* X labels */}
        {data.filter((_, i) => i % 8 === 0 || i === data.length - 1).map((d, i) => {
          const idx = data.indexOf(d);
          return (
            <text key={i} x={xs[idx] * scale} y={scaledH - 4} textAnchor="middle" fontSize={8} fill="#9ca3af">
              {d.date.slice(5)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
