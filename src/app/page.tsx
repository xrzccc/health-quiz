"use client";

import Link from "next/link";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white">
      <div className="max-w-2xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-block mb-6 px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
          科学 · 个性化 · 免费测评
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-4">
          发现你的
          <span className="text-emerald-600"> 最佳健康方案</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-md mx-auto mb-10">
          基于代谢科学的个性化健康评估，3 分钟了解你的身体，获取专属饮食与运动计划。
        </p>

        <Link
          href="/quiz"
          className="inline-block px-10 py-4 bg-emerald-500 text-white text-lg font-semibold rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-600 active:scale-95 transition-all"
        >
          开始免费测评 →
        </Link>

        <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-400">
          <span>✓ 无需注册</span>
          <span>✓ 仅需 3 分钟</span>
          <span>✓ 科学算法</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              title: "Mifflin-St Jeor",
              desc: "采用国际临床营养学标准公式，精准计算你的基础代谢率",
            },
            {
              title: "个性化预测",
              desc: "基于你的身体数据与生活习惯，生成专属体重变化曲线",
            },
            {
              title: "隐私优先",
              desc: "所有数据仅存储在本地，无需注册账号即可完成全部测评",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-md transition-all"
            >
              <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
