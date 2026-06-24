import { describe, it, expect } from "vitest";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function api(path: string, options?: RequestInit) {
  return fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
}

describe("Pay E2E flow", () => {
  it("complete flow: step1 → step2 → step3 → submit → results(locked) → pay → results(unlocked)", async () => {
    const userId = "00000000-0000-0000-0000-000000000030";

    // Step 1
    const s1 = await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 1,
        data: { gender: "female", goal: "lose_weight" },
      }),
    });
    expect(s1.status).toBe(200);

    // Verify progress after step 1
    const p1 = await api(`/api/assessment/progress?userId=${userId}`);
    const p1Json = await p1.json();
    expect(p1Json.currentStep).toBe(1);
    expect(p1Json.data.gender).toBe("female");

    // Step 2
    const s2 = await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 2,
        data: { age: 28, height: 163, weight: 68, targetWeight: 58 },
      }),
    });
    expect(s2.status).toBe(200);

    // Step 3
    const s3 = await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 3,
        data: { activityLevel: "moderate" },
      }),
    });
    expect(s3.status).toBe(200);

    // Verify progress after all steps
    const p3 = await api(`/api/assessment/progress?userId=${userId}`);
    const p3Json = await p3.json();
    expect(p3Json.currentStep).toBe(3);
    expect(p3Json.data.activityLevel).toBe("moderate");

    // Submit
    const sub = await api("/api/assessment/submit", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
    expect(sub.status).toBe(200);

    // Results (should be locked)
    const r1 = await api(`/api/results?userId=${userId}`);
    const r1Json = await r1.json();
    expect(r1Json.isSubscribed).toBe(false);
    expect(r1Json.lockedFields).toBeDefined();

    // Pay
    const pay = await api("/api/pay", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
    expect(pay.status).toBe(200);

    // Results (should be unlocked)
    const r2 = await api(`/api/results?userId=${userId}`);
    const r2Json = await r2.json();
    expect(r2Json.isSubscribed).toBe(true);
    expect(r2Json.targetDate).toBeDefined();
    expect(r2Json.projectedCurve).toBeDefined();
    expect(r2Json.projectedCurve.length).toBeGreaterThan(0);
  });

  it("resubmit after payment keeps results unlocked", async () => {
    const userId = "00000000-0000-0000-0000-000000000031";

    // Setup, submit, pay
    await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 1,
        data: { gender: "male", goal: "maintain" },
      }),
    });
    await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 2,
        data: { age: 40, height: 180, weight: 80, targetWeight: 80 },
      }),
    });
    await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 3,
        data: { activityLevel: "active" },
      }),
    });
    await api("/api/assessment/submit", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
    await api("/api/pay", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });

    // Resubmit (e.g., user changes data)
    await api("/api/assessment/step", {
      method: "POST",
      body: JSON.stringify({
        userId,
        step: 2,
        data: { age: 40, height: 180, weight: 82, targetWeight: 78 },
      }),
    });
    await api("/api/assessment/submit", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });

    // Results still unlocked (subscription persists)
    const r = await api(`/api/results?userId=${userId}`);
    const rJson = await r.json();
    expect(rJson.isSubscribed).toBe(true);
    expect(rJson.targetDate).toBeDefined();
  });
});
