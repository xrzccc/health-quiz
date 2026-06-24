import { z } from "zod";

export const genderEnum = z.enum(["male", "female"], {
  errorMap: () => ({ message: "性别必须是 male 或 female" }),
});

export const goalEnum = z.enum(["lose_weight", "maintain", "gain_muscle"], {
  errorMap: () => ({ message: "目标必须是 lose_weight / maintain / gain_muscle" }),
});

export const activityLevelEnum = z.enum(
  ["sedentary", "light", "moderate", "active", "very_active"],
  { errorMap: () => ({ message: "运动频率值无效" }) }
);

// Metadata is a flexible JSON object for extended survey fields
const metadataSchema = z.record(z.unknown()).optional();

export const step1Schema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
  step: z.literal(1),
  data: z.object({
    gender: genderEnum,
    goal: goalEnum,
  }),
  metadata: metadataSchema,
});

export const step2Schema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
  step: z.literal(2),
  data: z.object({
    age: z.number().int().min(10, "年龄不能小于 10").max(120, "年龄不能大于 120"),
    height: z.number().min(100, "身高不能小于 100cm").max(250, "身高不能大于 250cm"),
    weight: z.number().min(25, "体重不能小于 25kg").max(300, "体重不能大于 300kg"),
    targetWeight: z.number().min(25, "目标体重不能小于 25kg").max(300, "目标体重不能大于 300kg"),
  }),
  metadata: metadataSchema,
});

export const step3Schema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
  step: z.literal(3),
  data: z.object({
    activityLevel: activityLevelEnum,
  }),
  metadata: metadataSchema,
});

export const step4Schema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
  step: z.literal(4),
  data: metadataSchema,
  metadata: metadataSchema,
});

export const stepSchema = z.discriminatedUnion("step", [
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
]);

export const submitSchema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
});

export const paySchema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
});

export const progressQuerySchema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
});

export const resultsQuerySchema = z.object({
  userId: z.string().uuid("无效的用户 ID"),
});

export type Step1Input = z.infer<typeof step1Schema>;
export type Step2Input = z.infer<typeof step2Schema>;
export type Step3Input = z.infer<typeof step3Schema>;
export type Step4Input = z.infer<typeof step4Schema>;
export type StepInput = z.infer<typeof stepSchema>;
export type SubmitInput = z.infer<typeof submitSchema>;
export type PayInput = z.infer<typeof paySchema>;
