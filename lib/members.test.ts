import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as firebaseAdmin from "firebase-admin";
import {
  getMemberIdByGithubId,
  profileToMember,
  profileToMemberInternal,
  type MemberDocument,
} from "./members";

if (!firebaseAdmin.apps.length) {
  firebaseAdmin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || "test-project",
  });
}

const db = () => firebaseAdmin.firestore();

beforeEach(async () => {
  const docs = await db().collection("members").listDocuments();
  await Promise.all(docs.map((d) => d.delete()));
});

describe("getMemberIdByGithubId", () => {
  it("returns the Discord ID of the member linked to the GitHub ID", async () => {
    await db().collection("members").doc("alice").set({ githubId: "100" });
    await db().collection("members").doc("bob").set({ githubId: "200" });
    expect(await getMemberIdByGithubId("200")).toBe("bob");
  });

  it("accepts a numeric ID as delivered by GitHub webhooks", async () => {
    await db().collection("members").doc("alice").set({ githubId: "100" });
    expect(await getMemberIdByGithubId(100)).toBe("alice");
  });

  it("returns null when no member is linked", async () => {
    await db().collection("members").doc("alice").set({ githubId: "100" });
    expect(await getMemberIdByGithubId("999")).toBeNull();
  });

  it.each(["", "  ", "abc", "12a", "-1", "1.5"])(
    "returns null for a non-numeric ID %j",
    async (input) => {
      await db().collection("members").doc("alice").set({ githubId: "abc" });
      expect(await getMemberIdByGithubId(input)).toBeNull();
    },
  );

  it("excludes opted-out members", async () => {
    await db()
      .collection("members")
      .doc("left")
      .set({ githubId: "100", optedOut: true });
    expect(await getMemberIdByGithubId("100")).toBeNull();
  });

  it("excludes sub-account docs and picks the active member", async () => {
    await db()
      .collection("members")
      .doc("sub")
      .set({ githubId: "100", isSubAccount: true });
    await db().collection("members").doc("main").set({ githubId: "100" });
    expect(await getMemberIdByGithubId("100")).toBe("main");
  });
});

// 学年はプロフィール編集で「年度（4月始まり）」をキーに yearByFiscal へ保存される。
// 1〜3月は暦年と年度がずれるため、読み出し側も年度で引かないと学年が空になる。
describe("year in profileToMember / profileToMemberInternal", () => {
  const visibility = Object.fromEntries(
    [
      "studentId",
      "nickname",
      "lastName",
      "firstName",
      "faculty",
      "currentOrg",
      "birthDate",
      "gender",
      "bio",
      "line",
      "github",
      "x",
      "linkedin",
      "discord",
    ].map((k) => [k, "public"]),
  );

  function memberDoc(yearByFiscal: Record<string, string>): MemberDocument {
    return {
      discordUsername: "alice",
      discordAvatar: "",
      studentId: "",
      nickname: "alice",
      lastName: "山田",
      firstName: "花子",
      bio: "",
      memberType: "学部生",
      yearByFiscal,
      visibility,
    } as unknown as MemberDocument;
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe.each([
    ["profileToMember", profileToMember],
    ["profileToMemberInternal", profileToMemberInternal],
  ])("%s", (_name, toMember) => {
    it("reads the current fiscal year's grade in May", () => {
      vi.setSystemTime(new Date("2026-05-15T03:00:00Z"));
      expect(toMember("alice", memberDoc({ "2026": "学部2年" })).year).toBe(
        "学部2年",
      );
    });

    it("still reads the current fiscal year's grade in February", () => {
      // 2027年2月は2026年度。プロフィール編集はキー "2026" に保存している。
      vi.setSystemTime(new Date("2027-02-15T03:00:00Z"));
      expect(toMember("alice", memberDoc({ "2026": "学部2年" })).year).toBe(
        "学部2年",
      );
    });
  });
});
