"use client";

import { usePathname } from "next/navigation";

const STEPS = [
  { num: 1, label: "基本信息", path: "/quiz/step1" },
  { num: 2, label: "身体数据", path: "/quiz/step2" },
  { num: 3, label: "运动习惯", path: "/quiz/step3" },
  { num: 4, label: "生活方式", path: "/quiz/step4" },
];

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentStep = STEPS.findIndex((s) => pathname.startsWith(s.path));
  const activeStep = currentStep >= 0 ? currentStep + 1 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Progress bar */}
      <div className="max-w-lg mx-auto px-4 pt-6 pb-2">
        <div className="flex justify-between mb-2">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  i + 1 <= activeStep
                    ? "bg-emerald-500 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i + 1 < activeStep ? "✓" : s.num}
              </div>
              <span className="text-xs mt-1 text-gray-500 hidden sm:block">
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <div className="relative h-1 bg-gray-200 rounded-full mt-3">
          <div
            className="absolute h-1 bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(activeStep / STEPS.length) * 100}%` }}
          />
        </div>
        <div className="text-center text-xs text-gray-400 mt-1">
          步骤 {activeStep} / {STEPS.length}
        </div>
      </div>

      <main>{children}</main>
    </div>
  );
}
