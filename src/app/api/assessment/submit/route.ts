import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { submitSchema } from "@/lib/validation";
import { calculateHealthAssessment } from "@/lib/calculator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = submitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.errors },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;

    const assessment = await prisma.assessment.findUnique({
      where: { userId },
    });

    if (!assessment) {
      return NextResponse.json(
        { success: false, error: "No assessment data found" },
        { status: 404 }
      );
    }

    // Validate all steps completed
    if (
      !assessment.gender ||
      !assessment.goal ||
      !assessment.age ||
      !assessment.height ||
      !assessment.weight ||
      !assessment.targetWeight ||
      !assessment.activityLevel
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Assessment incomplete — all steps must be filled",
          currentStep: assessment.currentStep,
        },
        { status: 400 }
      );
    }

    const result = calculateHealthAssessment({
      gender: assessment.gender as "male" | "female",
      goal: assessment.goal as "lose_weight" | "maintain" | "gain_muscle",
      age: assessment.age,
      height: Number(assessment.height),
      weight: Number(assessment.weight),
      targetWeight: Number(assessment.targetWeight),
      activityLevel: assessment.activityLevel as
        | "sedentary"
        | "light"
        | "moderate"
        | "active"
        | "very_active",
    });

    // Upsert calculation result
    await prisma.calculationResult.upsert({
      where: { userId },
      create: {
        userId,
        bmi: result.bmi,
        bmiCategory: result.bmiCategory,
        bmr: result.bmr,
        tdee: result.tdee,
        dailyCalTarget: result.dailyCalTarget,
        targetDate: new Date(result.targetDate),
        projectedCurve: result.projectedCurve,
      },
      update: {
        bmi: result.bmi,
        bmiCategory: result.bmiCategory,
        bmr: result.bmr,
        tdee: result.tdee,
        dailyCalTarget: result.dailyCalTarget,
        targetDate: new Date(result.targetDate),
        projectedCurve: result.projectedCurve,
      },
    });

    // Mark assessment as completed
    await prisma.assessment.update({
      where: { userId },
      data: { status: "completed", currentStep: 4 },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Submit error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
