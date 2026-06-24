import { describe, it, expect, beforeAll, afterAll } from "vitest";

// Note: These API integration tests require a running database.
// They use fetch against the local Next.js dev server.
// Run `npx prisma dev` and `npm run dev` before running these tests.

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const TEST_USER_ID = "00000000-0000-0000-0000-000000000001";

function api(path: string, options?: RequestInit) {
  return fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
}

describe("Assessment API (integration)", () => {
  describe("POST /api/assessment/step", () => {
    it("saves step 1 and returns success", async () => {
      const res = await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          step: 1,
          data: { gender: "male", goal: "lose_weight" },
        }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.currentStep).toBe(1);
    });

    it("saves step 2 and returns success", async () => {
      const res = await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          step: 2,
          data: { age: 30, height: 175, weight: 85, targetWeight: 75 },
        }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.currentStep).toBe(2);
    });

    it("saves step 3 and returns success", async () => {
      const res = await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          step: 3,
          data: { activityLevel: "moderate" },
        }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.currentStep).toBe(3);
    });

    it("rejects invalid step data", async () => {
      const res = await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          step: 2,
          data: { age: -5, height: 300, weight: 0, targetWeight: 999 },
        }),
      });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.success).toBe(false);
    });

    it("rejects unknown step", async () => {
      const res = await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          step: 4,
          data: { foo: "bar" },
        }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/assessment/progress", () => {
    it("returns progress for user with data", async () => {
      const res = await api(`/api/assessment/progress?userId=${TEST_USER_ID}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.currentStep).toBeGreaterThanOrEqual(1);
    });

    it("returns empty progress for new user", async () => {
      const newUserId = "00000000-0000-0000-0000-000000000099";
      const res = await api(`/api/assessment/progress?userId=${newUserId}`);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.currentStep).toBe(0);
      expect(json.data).toBeNull();
    });

    it("rejects missing userId", async () => {
      const res = await api(`/api/assessment/progress`);
      expect(res.status).toBe(400);
    });

    it("rejects non-UUID userId", async () => {
      const res = await api(`/api/assessment/progress?userId=not-a-uuid`);
      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/assessment/submit", () => {
    it("submits complete assessment and triggers calculation", async () => {
      const res = await api("/api/assessment/submit", {
        method: "POST",
        body: JSON.stringify({ userId: TEST_USER_ID }),
      });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
    });

    it("rejects submit for incomplete assessment", async () => {
      const incompleteUserId = "00000000-0000-0000-0000-000000000002";
      // Only save step1 for this user
      await api("/api/assessment/step", {
        method: "POST",
        body: JSON.stringify({
          userId: incompleteUserId,
          step: 1,
          data: { gender: "female", goal: "maintain" },
        }),
      });

      const res = await api("/api/assessment/submit", {
        method: "POST",
        body: JSON.stringify({ userId: incompleteUserId }),
      });
      expect(res.status).toBe(400);
    });

    it("rejects submit for non-existent user", async () => {
      const res = await api("/api/assessment/submit", {
        method: "POST",
        body: JSON.stringify({ userId: "00000000-0000-0000-0000-000000000099" }),
      });
      expect(res.status).toBe(404);
    });
  });
});
