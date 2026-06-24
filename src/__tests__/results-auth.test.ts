import { describe, it, expect, beforeAll } from "vitest";

// Note: These tests require a running database with:
// - A user with completed assessment and calculation results
// - The user's subscription status can be toggled via /api/pay

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const TEST_USER_ID = "00000000-0000-0000-0000-000000000001";

function api(path: string) {
  return fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
  });
}

function apiPost(path: string, body: unknown) {
  return fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Results auth & paywall", () => {
  describe("GET /api/results", () => {
    it("returns 404 for user with no results", async () => {
      const res = await api("/api/results?userId=00000000-0000-0000-0000-000000000099");
      expect(res.status).toBe(404);
    });

    it("returns 404 for non-existent user", async () => {
      const res = await api("/api/results?userId=00000000-0000-0000-0000-000000000050");
      expect(res.status).toBe(404);
    });

    it("rejects non-UUID userId", async () => {
      const res = await api("/api/results?userId=abc");
      expect(res.status).toBe(400);
    });
  });

  describe("Subscription-gated fields", () => {
    // First ensure user is in free state
    beforeAll(async () => {
      // Reset to free by creating a fresh user
      // In a real app, we'd have an admin endpoint. Here we rely on test setup.
    });

    it("free user does NOT receive protected fields", async () => {
      // Create a fresh free user with complete assessment
      const freeUserId = "00000000-0000-0000-0000-000000000010";

      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: freeUserId,
          step: 1,
          data: { gender: "male", goal: "lose_weight" },
        }),
      });
      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: freeUserId,
          step: 2,
          data: { age: 28, height: 180, weight: 90, targetWeight: 80 },
        }),
      });
      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: freeUserId,
          step: 3,
          data: { activityLevel: "active" },
        }),
      });
      await fetch(`${BASE_URL}/api/assessment/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: freeUserId }),
      });

      const res = await api(`/api/results?userId=${freeUserId}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.isSubscribed).toBe(false);
      expect(json.lockedFields).toBeDefined();
      expect(json.lockedFields).toContain("targetDate");
      expect(json.lockedFields).toContain("projectedCurve");
      // Protected fields must be absent
      expect(json.targetDate).toBeUndefined();
      expect(json.projectedCurve).toBeUndefined();
      // Unprotected fields must be present
      expect(json.bmi).toBeDefined();
      expect(json.bmiCategory).toBeDefined();
      expect(json.bmr).toBeDefined();
      expect(json.tdee).toBeDefined();
      expect(json.dailyCalTarget).toBeDefined();
    });

    it("paid user receives all fields", async () => {
      const paidUserId = "00000000-0000-0000-0000-000000000011";

      // Complete assessment
      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: paidUserId,
          step: 1,
          data: { gender: "female", goal: "gain_muscle" },
        }),
      });
      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: paidUserId,
          step: 2,
          data: { age: 25, height: 165, weight: 55, targetWeight: 60 },
        }),
      });
      await apiPost("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: paidUserId,
          step: 3,
          data: { activityLevel: "very_active" },
        }),
      });
      await fetch(`${BASE_URL}/api/assessment/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: paidUserId }),
      });

      // Pay
      await apiPost("/api/pay", { userId: paidUserId });

      const res = await api(`/api/results?userId=${paidUserId}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.isSubscribed).toBe(true);
      expect(json.targetDate).toBeDefined();
      expect(json.projectedCurve).toBeDefined();
      // lockedFields should not be present for paid users
      expect(json.lockedFields).toBeUndefined();
    });
  });

  describe("POST /api/pay", () => {
    it("updates subscription status to paid", async () => {
      const payUserId = "00000000-0000-0000-0000-000000000012";
      const res = await apiPost("/api/pay", { userId: payUserId });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.subscriptionStatus).toBe("paid");
    });

    it("is idempotent - calling pay twice succeeds", async () => {
      const payUserId = "00000000-0000-0000-0000-000000000013";
      await apiPost("/api/pay", { userId: payUserId });
      const res = await apiPost("/api/pay", { userId: payUserId });
      expect(res.status).toBe(200);
      expect((await res.json()).success).toBe(true);
    });

    it("rejects non-UUID userId", async () => {
      const res = await apiPost("/api/pay", { userId: "not-a-uuid" });
      expect(res.status).toBe(400);
    });
  });

  describe("End-to-end: free → pay → unlocked", () => {
    it("transitions from free (locked) to paid (unlocked)", async () => {
      const e2eUserId = "00000000-0000-0000-0000-000000000020";

      // Complete assessment
      await apiPost("/api/assessment/step", {
        body: JSON.stringify({
          userId: e2eUserId,
          step: 1,
          data: { gender: "male", goal: "lose_weight" },
        }),
      });
      await apiPost("/api/assessment/step", {
        body: JSON.stringify({
          userId: e2eUserId,
          step: 2,
          data: { age: 35, height: 178, weight: 95, targetWeight: 82 },
        }),
      });
      await apiPost("/api/assessment/step", {
        body: JSON.stringify({
          userId: e2eUserId,
          step: 3,
          data: { activityLevel: "light" },
        }),
      });
      await fetch(`${BASE_URL}/api/assessment/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: e2eUserId }),
      });

      // Check free results (should be locked)
      const freeRes = await api(`/api/results?userId=${e2eUserId}`);
      const freeJson = await freeRes.json();
      expect(freeJson.isSubscribed).toBe(false);
      expect(freeJson.targetDate).toBeUndefined();

      // Pay
      await apiPost("/api/pay", { userId: e2eUserId });

      // Check paid results (should be unlocked)
      const paidRes = await api(`/api/results?userId=${e2eUserId}`);
      const paidJson = await paidRes.json();
      expect(paidJson.isSubscribed).toBe(true);
      expect(paidJson.targetDate).toBeDefined();
      expect(paidJson.projectedCurve).toBeDefined();
    });
  });
});
