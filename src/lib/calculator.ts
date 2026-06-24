type Gender = "male" | "female";
type Goal = "lose_weight" | "maintain" | "gain_muscle";
type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

interface AssessmentInput {
  gender: Gender;
  goal: Goal;
  age: number;
  height: number; // cm
  weight: number; // kg
  targetWeight: number; // kg
  activityLevel: ActivityLevel;
}

interface BMIClassification {
  category: string;
  lower: number;
  upper: number;
}

const BMI_CLASSIFICATIONS: BMIClassification[] = [
  { category: "underweight", lower: 0, upper: 18.5 },
  { category: "normal", lower: 18.5, upper: 25 },
  { category: "overweight", lower: 25, upper: 30 },
  { category: "obese", lower: 30, upper: Infinity },
];

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const CALORIE_ADJUSTMENTS: Record<Goal, number> = {
  lose_weight: -500,
  maintain: 0,
  gain_muscle: 300,
};

const KCAL_PER_KG = 7700;

export interface CalculationResult {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  dailyCalTarget: number;
  targetDate: string; // ISO date string
  projectedCurve: Array<{ date: string; weight: number }>;
}

function classifyBMI(bmi: number): string {
  for (const cls of BMI_CLASSIFICATIONS) {
    if (bmi >= cls.lower && bmi < cls.upper) {
      return cls.category;
    }
  }
  return "obese";
}

function calculateBMR(gender: Gender, weight: number, height: number, age: number): number {
  // Mifflin-St Jeor equation
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(gender === "male" ? base + 5 : base - 161);
}

function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

function calculateDailyCalTarget(tdee: number, goal: Goal): number {
  return tdee + CALORIE_ADJUSTMENTS[goal];
}

function calculateTargetDate(
  weight: number,
  targetWeight: number,
  dailyAdjustment: number
): string {
  if (dailyAdjustment === 0) {
    // maintain: no target date, return far future
    const far = new Date();
    far.setFullYear(far.getFullYear() + 10);
    return far.toISOString().split("T")[0];
  }

  const kgToLose = Math.abs(targetWeight - weight);
  const dailyDeficit = Math.abs(dailyAdjustment);
  const daysRequired = Math.round((kgToLose * KCAL_PER_KG) / dailyDeficit);

  const target = new Date();
  target.setDate(target.getDate() + daysRequired);
  return target.toISOString().split("T")[0];
}

function generateProjectedCurve(
  weight: number,
  targetWeight: number,
  dailyAdjustment: number,
  daysRequired: number
): Array<{ date: string; weight: number }> {
  const curve: Array<{ date: string; weight: number }> = [];
  const dailyWeightChange = dailyAdjustment / KCAL_PER_KG;

  // Generate one point per week, up to 52 weeks max
  const interval = Math.max(1, Math.floor(daysRequired / 52));
  const points = Math.min(52, daysRequired);

  for (let i = 0; i <= points; i++) {
    const day = Math.min(i * interval, daysRequired);
    const currentWeight = weight + dailyWeightChange * day;
    const date = new Date();
    date.setDate(date.getDate() + day);
    curve.push({
      date: date.toISOString().split("T")[0],
      weight: Math.round(currentWeight * 10) / 10,
    });
  }

  // Ensure last point matches target date and weight
  if (curve[curve.length - 1].date !== new Date(Date.now() + daysRequired * 86400000).toISOString().split("T")[0]) {
    const target = new Date();
    target.setDate(target.getDate() + daysRequired);
    curve.push({
      date: target.toISOString().split("T")[0],
      weight: targetWeight,
    });
  }

  return curve;
}

export function calculateHealthAssessment(input: AssessmentInput): CalculationResult {
  const { gender, goal, age, height, weight, targetWeight, activityLevel } = input;

  const heightM = height / 100;
  const bmi = Math.round((weight / (heightM * heightM)) * 10) / 10;
  const bmiCategory = classifyBMI(bmi);

  const bmr = calculateBMR(gender, weight, height, age);
  const tdee = calculateTDEE(bmr, activityLevel);
  const dailyCalTarget = calculateDailyCalTarget(tdee, goal);

  const dailyAdjustment = dailyCalTarget - tdee;
  const kgToChange = Math.abs(targetWeight - weight);

  let targetDate: string;
  let projectedCurve: Array<{ date: string; weight: number }>;

  if (goal === "maintain" || dailyAdjustment === 0 || kgToChange === 0) {
    const far = new Date();
    far.setFullYear(far.getFullYear() + 10);
    targetDate = far.toISOString().split("T")[0];
    projectedCurve = [{ date: targetDate, weight: targetWeight }];
  } else {
    const dailyDeficit = Math.abs(dailyAdjustment);
    const daysRequired = Math.round((kgToChange * KCAL_PER_KG) / dailyDeficit);
    targetDate = calculateTargetDate(weight, targetWeight, dailyAdjustment);
    projectedCurve = generateProjectedCurve(weight, targetWeight, dailyAdjustment, daysRequired);
  }

  return {
    bmi,
    bmiCategory,
    bmr,
    tdee,
    dailyCalTarget,
    targetDate,
    projectedCurve,
  };
}
