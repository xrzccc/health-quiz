import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { progressQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = progressQuerySchema.safeParse({
      userId: searchParams.get("userId"),
    });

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
      return NextResponse.json({
        success: true,
        currentStep: 0,
        data: null,
      });
    }

    return NextResponse.json({
      success: true,
      currentStep: assessment.currentStep,
      status: assessment.status,
      data: {
        gender: assessment.gender,
        goal: assessment.goal,
        age: assessment.age,
        height: assessment.height?.toString(),
        weight: assessment.weight?.toString(),
        targetWeight: assessment.targetWeight?.toString(),
        activityLevel: assessment.activityLevel,
      },
      metadata: assessment.metadata,
    });
  } catch (error) {
    console.error("Progress fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
