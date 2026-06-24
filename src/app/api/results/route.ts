import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resultsQuerySchema } from "@/lib/validation";

const SENSITIVE_FIELDS = ["targetDate", "projectedCurve"] as const;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = resultsQuerySchema.safeParse({
      userId: searchParams.get("userId"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.errors },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const result = await prisma.calculationResult.findUnique({
      where: { userId },
    });

    if (!result) {
      return NextResponse.json(
        { success: false, error: "No calculation results found. Submit assessment first." },
        { status: 404 }
      );
    }

    const isSubscribed = user.subscription === "paid";

    const baseResponse = {
      bmi: result.bmi,
      bmiCategory: result.bmiCategory,
      bmr: result.bmr,
      tdee: result.tdee,
      dailyCalTarget: result.dailyCalTarget,
      isSubscribed,
    };

    if (isSubscribed) {
      return NextResponse.json({
        ...baseResponse,
        targetDate: result.targetDate,
        projectedCurve: result.projectedCurve,
      });
    }

    return NextResponse.json({
      ...baseResponse,
      lockedFields: [...SENSITIVE_FIELDS],
      tip: "升级会员解锁完整预测曲线与目标达成日期",
    });
  } catch (error) {
    console.error("Results fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
