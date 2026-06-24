const BASE = "";

export interface StepData {
  [key: string]: unknown;
}

export interface ProgressData {
  success: boolean;
  currentStep: number;
  status: string;
  data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
}

export interface CalculationResult {
  bmi: string;
  bmiCategory: string;
  bmr: string;
  tdee: string;
  dailyCalTarget: string;
  isSubscribed: boolean;
  targetDate?: string;
  projectedCurve?: Array<{ date: string; weight: number }>;
  lockedFields?: string[];
  tip?: string;
}

export async function saveStep(
  userId: string,
  step: number,
  data?: StepData,
  metadata?: StepData
): Promise<{ success: boolean; currentStep: number }> {
  const body: Record<string, unknown> = { userId, step };
  if (data) body.data = data;
  if (metadata) body.metadata = metadata;

  const res = await fetch(`${BASE}/api/assessment/step`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function getProgress(userId: string): Promise<ProgressData> {
  const res = await fetch(`${BASE}/api/assessment/progress?userId=${userId}`);
  return res.json();
}

export async function submitAssessment(userId: string): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE}/api/assessment/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  return res.json();
}

export async function getResults(userId: string): Promise<CalculationResult> {
  const res = await fetch(`${BASE}/api/results?userId=${userId}`);
  return res.json();
}

export async function pay(userId: string): Promise<{ success: boolean; subscriptionStatus: string }> {
  const res = await fetch(`${BASE}/api/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  return res.json();
}

// User ID management
const USER_ID_KEY = "health_quiz_user_id";

export function getUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}
