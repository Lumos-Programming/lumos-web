import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as firebaseAdmin from "firebase-admin";
import { getAdminMembers } from "./actions";

const mocks = vi.hoisted(() => ({ isAdmin: vi.fn() }));

vi.mock("@/lib/auth", () => ({ isAdmin: mocks.isAdmin }));

if (!firebaseAdmin.apps.length) {
  firebaseAdmin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || "test-project",
  });
}

const db = () => firebaseAdmin.firestore();

beforeEach(async () => {
  mocks.isAdmin.mockResolvedValue(true);
  const docs = await db().collection("members").listDocuments();
  await Promise.all(docs.map((d) => d.delete()));
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
});

// 学年はプロフィール編集で「年度（4月始まり）」をキーに yearByFiscal へ保存される。
// 管理画面の学年列・学年フィルタは、1〜3月でもその年度の学年を表示する必要がある。
describe("getAdminMembers year", () => {
  async function seedAlice() {
    await db()
      .collection("members")
      .doc("alice")
      .set({ memberType: "学部生", yearByFiscal: { "2026": "学部2年" } });
  }

  it("shows the current fiscal year's grade in May", async () => {
    vi.setSystemTime(new Date("2026-05-15T03:00:00Z"));
    await seedAlice();
    const [row] = await getAdminMembers();
    expect(row.year).toBe("学部2年");
  });

  it("still shows the current fiscal year's grade in February", async () => {
    // 2027年2月は2026年度
    vi.setSystemTime(new Date("2027-02-15T03:00:00Z"));
    await seedAlice();
    const [row] = await getAdminMembers();
    expect(row.year).toBe("学部2年");
  });
});

// 公開設定の画面で、非公開は「自分だけが閲覧できます」と説明している
describe("getAdminMembers gender", () => {
  async function genderOf(data: Record<string, unknown>) {
    await db().collection("members").doc("alice").set(data);
    const [row] = await getAdminMembers();
    return row.gender;
  }

  it("returns the gender when it is visible to members", async () => {
    expect(
      await genderOf({ gender: "女性", visibility: { gender: "internal" } }),
    ).toBe("女性");
  });

  it("does not expose a gender the member made private", async () => {
    expect(
      await genderOf({ gender: "女性", visibility: { gender: "private" } }),
    ).toBe("非公開");
  });

  it("keeps an empty gender as unset even when private", async () => {
    expect(
      await genderOf({ gender: "", visibility: { gender: "private" } }),
    ).toBeFalsy();
  });
});
