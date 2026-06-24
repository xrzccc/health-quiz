import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { paySchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = paySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.errors },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;

    // Ensure user exists
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId },
      update: {},
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        subscription: "paid",
        paidAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      subscriptionStatus: "paid",
    });
  } catch (error) {
    console.error("Pay error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
