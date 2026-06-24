import { describe, it, expect } from "vitest";
import { calculateHealthAssessment } from "@/lib/calculator";

describe("calculateHealthAssessment", () => {
  const validInput = {
    gender: "male" as const,
    goal: "lose_weight" as const,
    age: 30,
    height: 175,
    weight: 85,
    targetWeight: 75,
    activityLevel: "moderate" as const,
  };

  describe("BMI calculation", () => {
    it("calculates BMI correctly for male", () => {
      const result = calculateHealthAssessment(validInput);
      // BMI = 85 / (1.75 * 1.75) = 27.8
      expect(result.bmi).toBe(27.8);
    });

    it("classifies underweight correctly", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 50,
        height: 180,
      });
      expect(r.bmiCategory).toBe("underweight");
    });

    it("classifies normal weight correctly", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 70,
        height: 175,
      });
      expect(r.bmiCategory).toBe("normal");
    });

    it("classifies overweight correctly", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 85,
        height: 175,
      });
      expect(r.bmiCategory).toBe("overweight");
    });

    it("classifies obese correctly", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 110,
        height: 170,
      });
      expect(r.bmiCategory).toBe("obese");
    });
  });

  describe("BMR calculation (Mifflin-St Jeor)", () => {
    it("calculates BMR for male", () => {
      const result = calculateHealthAssessment(validInput);
      // 10*85 + 6.25*175 - 5*30 + 5 = 850 + 1093.75 - 150 + 5 = 1799
      expect(result.bmr).toBe(1799);
    });

    it("calculates BMR for female", () => {
      const result = calculateHealthAssessment({
        ...validInput,
        gender: "female",
        weight: 65,
        height: 165,
        age: 25,
      });
      // 10*65 + 6.25*165 - 5*25 - 161 = 650 + 1031.25 - 125 - 161 = 1395
      expect(result.bmr).toBe(1395);
    });
  });

  describe("TDEE calculation", () => {
    it("applies sedentary multiplier (1.2)", () => {
      const r = calculateHealthAssessment({ ...validInput, activityLevel: "sedentary" });
      // BMR=1799, TDEE=1799*1.2=2159
      expect(r.tdee).toBe(2159);
    });

    it("applies very_active multiplier (1.9)", () => {
      const r = calculateHealthAssessment({ ...validInput, activityLevel: "very_active" });
      // BMR=1799, TDEE=1799*1.9=3418
      expect(r.tdee).toBe(3418);
    });
  });

  describe("Daily calorie target", () => {
    it("adjusts for weight loss (TDEE - 500)", () => {
      const r = calculateHealthAssessment(validInput);
      expect(r.dailyCalTarget).toBe(r.tdee - 500);
    });

    it("equals TDEE for maintenance", () => {
      const r = calculateHealthAssessment({ ...validInput, goal: "maintain" });
      expect(r.dailyCalTarget).toBe(r.tdee);
    });

    it("adjusts for muscle gain (TDEE + 300)", () => {
      const r = calculateHealthAssessment({ ...validInput, goal: "gain_muscle" });
      expect(r.dailyCalTarget).toBe(r.tdee + 300);
    });
  });

  describe("Target date and projected curve", () => {
    it("produces a future target date for weight loss", () => {
      const r = calculateHealthAssessment(validInput);
      const targetDate = new Date(r.targetDate);
      expect(targetDate.getTime()).toBeGreaterThan(Date.now());
    });

    it("produces a far future date for maintenance", () => {
      const r = calculateHealthAssessment({ ...validInput, goal: "maintain" });
      const targetDate = new Date(r.targetDate);
      const tenYears = new Date();
      tenYears.setFullYear(tenYears.getFullYear() + 9);
      expect(targetDate.getTime()).toBeGreaterThan(tenYears.getTime());
    });

    it("produces non-empty projected curve", () => {
      const r = calculateHealthAssessment(validInput);
      expect(r.projectedCurve.length).toBeGreaterThan(0);
      expect(r.projectedCurve[0]).toHaveProperty("date");
      expect(r.projectedCurve[0]).toHaveProperty("weight");
    });

    it("projected curve weight trends toward target for weight loss", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 85,
        targetWeight: 75,
      });
      const lastWeight = r.projectedCurve[r.projectedCurve.length - 1].weight;
      expect(lastWeight).toBeLessThan(85);
    });
  });

  describe("Edge cases", () => {
    it("handles target weight equal to current weight", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        weight: 75,
        targetWeight: 75,
        goal: "maintain",
      });
      expect(r.targetDate).toBeDefined();
    });

    it("handles weight gain scenario", () => {
      const r = calculateHealthAssessment({
        ...validInput,
        goal: "gain_muscle",
        weight: 70,
        targetWeight: 75,
      });
      // target date should be in the future
      expect(new Date(r.targetDate).getTime()).toBeGreaterThan(Date.now());
    });

    it("handles minimum valid age (10)", () => {
      const r = calculateHealthAssessment({ ...validInput, age: 10 });
      expect(r.bmr).toBeGreaterThan(0);
    });

    it("handles maximum valid age (120)", () => {
      const r = calculateHealthAssessment({ ...validInput, age: 120 });
      expect(r.bmr).toBeGreaterThan(0);
    });

    it("handles minimum valid height (100cm)", () => {
      const r = calculateHealthAssessment({ ...validInput, height: 100, weight: 50 });
      expect(r.bmi).toBeGreaterThan(0);
    });

    it("handles maximum valid height (250cm)", () => {
      const r = calculateHealthAssessment({ ...validInput, height: 250, weight: 100 });
      expect(r.bmi).toBeGreaterThan(0);
    });

    it("handles minimum valid weight (25kg)", () => {
      const r = calculateHealthAssessment({ ...validInput, weight: 25, height: 150 });
      expect(r.bmi).toBeGreaterThan(0);
    });

    it("handles maximum valid weight (300kg)", () => {
      const r = calculateHealthAssessment({ ...validInput, weight: 300, height: 200 });
      expect(r.bmi).toBeGreaterThan(0);
    });

    it("handles goal = maintain with activity = sedentary", () => {
      const r = calculateHealthAssessment({
        gender: "female",
        goal: "maintain",
        age: 45,
        height: 160,
        weight: 60,
        targetWeight: 60,
        activityLevel: "sedentary",
      });
      expect(r.dailyCalTarget).toBe(r.tdee);
      expect(r.targetDate).toBeDefined();
    });
  });
});
