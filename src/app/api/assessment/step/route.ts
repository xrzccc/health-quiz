import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stepSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = stepSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.errors },
        { status: 400 }
      );
    }

    const { userId, step, data, metadata } = parsed.data;

    // Ensure user exists
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId },
      update: {},
    });

    // Build update data based on step
    const updateData: Record<string, unknown> = { currentStep: step };

    if (step === 1 && "gender" in data) {
      updateData.gender = data.gender;
      updateData.goal = data.goal;
    } else if (step === 2 && "age" in data) {
      updateData.age = data.age;
      updateData.height = data.height;
      updateData.weight = data.weight;
      updateData.targetWeight = data.targetWeight;
    } else if (step === 3 && "activityLevel" in data) {
      updateData.activityLevel = data.activityLevel;
    }
    // Step 4 has no core fields — only metadata

    // Handle metadata merging
    if (metadata && Object.keys(metadata).length > 0) {
      const existing = await prisma.assessment.findUnique({
        where: { userId },
        select: { metadata: true },
      });

      const existingMeta = (existing?.metadata as Record<string, unknown>) ?? {};
      const mergedMeta = { ...existingMeta, ...metadata };
      updateData.metadata = mergedMeta;
    }

    // Upsert assessment
    await prisma.assessment.upsert({
      where: { userId },
      create: {
        userId,
        ...updateData,
      },
      update: updateData,
    });

    return NextResponse.json({ success: true, currentStep: step });
  } catch (error) {
    console.error("Step save error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
