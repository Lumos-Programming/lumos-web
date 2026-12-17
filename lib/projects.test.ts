import { describe, expect, it } from "vitest";
import {
  ALL_PROJECTS,
  ARCHIVED_PROJECTS,
  CURRENT_PROJECTS,
  getLeaderHref,
  getProjectByParam,
  getProjectPath,
  getProjectStatusLabel,
} from "./projects";

describe("project data", () => {
  it("has unique ids across current and archived projects", () => {
    const ids = ALL_PROJECTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses positive integer ids so that every project has a URL", () => {
    for (const p of ALL_PROJECTS) {
      expect(Number.isInteger(p.id) && p.id > 0).toBe(true);
      expect(getProjectByParam(String(p.id))).toBe(p);
    }
  });

  it("has a title, description and image for every project", () => {
    for (const p of ALL_PROJECTS) {
      expect(p.title).not.toBe("");
      expect(p.description).not.toBe("");
      expect(p.image).not.toBe("");
    }
  });

  it("contains both lists in ALL_PROJECTS", () => {
    expect(ALL_PROJECTS).toHaveLength(
      CURRENT_PROJECTS.length + ARCHIVED_PROJECTS.length,
    );
  });
});

describe("getProjectByParam", () => {
  it("finds a current project", () => {
    expect(getProjectByParam("1")?.title).toBe("Unityゲーム開発");
  });

  it("finds an archived project", () => {
    expect(getProjectByParam("101")?.kind).toBe("archived");
  });

  it("returns undefined for an id that no project has", () => {
    expect(getProjectByParam("999")).toBeUndefined();
    expect(getProjectByParam("0")).toBeUndefined();
  });

  it.each([
    "",
    "abc",
    "01",
    "1.0",
    "1e0",
    "+1",
    "-1",
    " 1",
    "1 ",
    "0x1",
    "１",
    "1/2",
    "Infinity",
    "9".repeat(400),
  ])("rejects %j, which is not a canonical positive integer", (param) => {
    expect(getProjectByParam(param)).toBeUndefined();
  });
});

describe("getProjectPath", () => {
  it("builds the detail page path from the id", () => {
    expect(getProjectPath({ id: 101 })).toBe("/projects/101");
  });
});

describe("getLeaderHref", () => {
  it("links to the member dialog on the members page", () => {
    expect(getLeaderHref({ leaderId: "967802261201887242" })).toBe(
      "/members?member=967802261201887242",
    );
  });

  it("returns null when the leader has no Discord ID", () => {
    expect(getLeaderHref({ leaderId: "" })).toBeNull();
  });

  it("escapes characters that would break the query string", () => {
    expect(getLeaderHref({ leaderId: "a&b=c" })).toBe(
      "/members?member=a%26b%3Dc",
    );
  });
});

describe("getProjectStatusLabel", () => {
  it("returns the status of a current project", () => {
    expect(getProjectStatusLabel(CURRENT_PROJECTS[1])).toBe("計画中");
  });

  it("returns the completion month of an archived project", () => {
    expect(getProjectStatusLabel(ARCHIVED_PROJECTS[0])).toBe("2025年12月完了");
  });
});
