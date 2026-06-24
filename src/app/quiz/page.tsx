"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUserId, getProgress } from "@/lib/api";

export default function QuizEntry() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const init = async () => {
      const userId = getUserId();

      try {
        const progress = await getProgress(userId);
        if (progress.success && progress.currentStep > 0 && progress.currentStep < 4) {
          // Resume from where they left off
          router.replace(`/quiz/step${progress.currentStep + 1}`);
          return;
        }
        if (progress.status === "completed") {
          router.replace("/quiz/results");
          return;
        }
      } catch {
        // New user, start fresh
      }

      setChecking(false);
    };

    init();
  }, [router]);

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400 text-sm">正在加载...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-12 text-center">
      <h2 className="text-2xl font-bold text-gray-900 mb-3">
        准备好了解你的身体了吗？
      </h2>
      <p className="text-gray-500 mb-8">
        我们将通过几个简单的问题，为你生成专属的健康评估报告。
      </p>
      <button
        onClick={() => router.push("/quiz/step1")}
        className="px-10 py-4 bg-emerald-500 text-white text-lg font-semibold rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-600 active:scale-95 transition-all"
      >
        开始测评 →
      </button>
    </div>
  );
}
