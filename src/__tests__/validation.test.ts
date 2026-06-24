import { describe, it, expect } from "vitest";
import {
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  stepSchema,
  submitSchema,
  paySchema,
} from "@/lib/validation";

describe("Validation schemas", () => {
  const validUserId = "123e4567-e89b-12d3-a456-426614174000";

  describe("step1Schema", () => {
    it("accepts valid step1 input", () => {
      const r = step1Schema.safeParse({
        userId: validUserId,
        step: 1,
        data: { gender: "male", goal: "lose_weight" },
      });
      expect(r.success).toBe(true);
    });

    it("rejects invalid gender", () => {
      const r = step1Schema.safeParse({
        userId: validUserId,
        step: 1,
        data: { gender: "other", goal: "lose_weight" },
      });
      expect(r.success).toBe(false);
    });

    it("rejects invalid goal", () => {
      const r = step1Schema.safeParse({
        userId: validUserId,
        step: 1,
        data: { gender: "male", goal: "invalid_goal" },
      });
      expect(r.success).toBe(false);
    });

    it("rejects missing userId", () => {
      const r = step1Schema.safeParse({
        step: 1,
        data: { gender: "male", goal: "lose_weight" },
      });
      expect(r.success).toBe(false);
    });

    it("rejects non-UUID userId", () => {
      const r = step1Schema.safeParse({
        userId: "not-a-uuid",
        step: 1,
        data: { gender: "male", goal: "lose_weight" },
      });
      expect(r.success).toBe(false);
    });
  });

  describe("step2Schema", () => {
    const validStep2 = {
      userId: validUserId,
      step: 2 as const,
      data: { age: 30, height: 175, weight: 80, targetWeight: 75 },
    };

    it("accepts valid step2 input", () => {
      const r = step2Schema.safeParse(validStep2);
      expect(r.success).toBe(true);
    });

    it("rejects age below 10", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, age: 9 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects age above 120", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, age: 121 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects height below 100", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, height: 99 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects height above 250", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, height: 251 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects weight below 25", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, weight: 24 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects weight above 300", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, weight: 301 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects target weight below 25", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, targetWeight: 24 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects non-integer age", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { ...validStep2.data, age: 30.5 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects negative values", () => {
      const r = step2Schema.safeParse({
        ...validStep2,
        data: { age: -1, height: -175, weight: -80, targetWeight: -75 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects NaN values", () => {
      const r = step2Schema.safeParse({
        userId: validUserId,
        step: 2,
        data: { age: NaN, height: 175, weight: 80, targetWeight: 75 },
      });
      expect(r.success).toBe(false);
    });

    it("rejects string values for numeric fields", () => {
      const r = step2Schema.safeParse({
        userId: validUserId,
        step: 2,
        data: { age: "30", height: 175, weight: 80, targetWeight: 75 },
      });
      expect(r.success).toBe(false);
    });
  });

  describe("step3Schema", () => {
    it("accepts valid step3 input", () => {
      const r = step3Schema.safeParse({
        userId: validUserId,
        step: 3,
        data: { activityLevel: "moderate" },
      });
      expect(r.success).toBe(true);
    });

    it("rejects invalid activity level", () => {
      const r = step3Schema.safeParse({
        userId: validUserId,
        step: 3,
        data: { activityLevel: "extreme" },
      });
      expect(r.success).toBe(false);
    });
  });

  describe("step4Schema", () => {
    it("accepts valid step4 input with metadata", () => {
      const r = step4Schema.safeParse({
        userId: validUserId,
        step: 4,
        metadata: {
          meal_rhythm: "一日三餐规律进食",
          meal_portion: "适中",
          sleep_quality: "7–8 小时，睡眠充足且质量好",
          stress_level: "3–4 分",
          water_intake: "1.5L–2L",
        },
      });
      expect(r.success).toBe(true);
    });

    it("accepts step4 with empty metadata", () => {
      const r = step4Schema.safeParse({
        userId: validUserId,
        step: 4,
      });
      expect(r.success).toBe(true);
    });

    it("rejects step4 with non-UUID userId", () => {
      const r = step4Schema.safeParse({
        userId: "bad",
        step: 4,
      });
      expect(r.success).toBe(false);
    });

    it("rejects step4 with wrong step literal", () => {
      const r = step4Schema.safeParse({
        userId: validUserId,
        step: 3,
      });
      expect(r.success).toBe(false);
    });
  });

  describe("stepSchema (discriminated union)", () => {
    it("accepts step 1 payload", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 1,
        data: { gender: "female", goal: "maintain" },
      });
      expect(r.success).toBe(true);
    });

    it("accepts step 2 payload", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 2,
        data: { age: 25, height: 165, weight: 55, targetWeight: 55 },
      });
      expect(r.success).toBe(true);
    });

    it("accepts step 3 payload", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 3,
        data: { activityLevel: "active" },
      });
      expect(r.success).toBe(true);
    });

    it("accepts step 4 payload with metadata", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 4,
        metadata: { meal_rhythm: "一日三餐", sleep_quality: "7–8 小时" },
      });
      expect(r.success).toBe(true);
    });

    it("rejects unknown step number", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 5,
        data: { foo: "bar" },
      });
      expect(r.success).toBe(false);
    });

    it("rejects step1 data shape for step2", () => {
      const r = stepSchema.safeParse({
        userId: validUserId,
        step: 2,
        data: { gender: "male", goal: "lose_weight" },
      });
      expect(r.success).toBe(false);
    });
  });

  describe("submitSchema", () => {
    it("accepts valid userId", () => {
      const r = submitSchema.safeParse({ userId: validUserId });
      expect(r.success).toBe(true);
    });

    it("rejects missing userId", () => {
      const r = submitSchema.safeParse({});
      expect(r.success).toBe(false);
    });

    it("rejects non-UUID userId", () => {
      const r = submitSchema.safeParse({ userId: "abc" });
      expect(r.success).toBe(false);
    });
  });

  describe("paySchema", () => {
    it("accepts valid userId", () => {
      const r = paySchema.safeParse({ userId: validUserId });
      expect(r.success).toBe(true);
    });

    it("rejects missing userId", () => {
      const r = paySchema.safeParse({});
      expect(r.success).toBe(false);
    });
  });
});
