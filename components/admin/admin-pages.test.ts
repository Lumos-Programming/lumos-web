import { readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADMIN_PORTAL_HREF, getAdminPages } from "./admin-pages";

const mocks = vi.hoisted(() => ({ isProduction: vi.fn(() => false) }));
vi.mock("@/lib/env", () => ({ isProduction: mocks.isProduction }));

afterEach(() => {
  mocks.isProduction.mockReturnValue(false);
});

const ADMIN_DIR = fileURLToPath(
  new URL("../../app/internal/(protected)/admin", import.meta.url),
);

/** app/internal/(protected)/admin/<名前>/page.tsx がある <名前> の URL */
function adminRouteHrefs(): string[] {
  return readdirSync(ADMIN_DIR, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(`${ADMIN_DIR}/${entry.name}/page.tsx`),
    )
    .map((entry) => `${ADMIN_PORTAL_HREF}/${entry.name}`)
    .sort();
}

describe("getAdminPages", () => {
  it("lists every admin page that exists under app/internal/(protected)/admin", () => {
    const hrefs = getAdminPages()
      .map((p) => p.href)
      .sort();
    // 管理ページを足したのに一覧に足し忘れると、ここで落ちる
    expect(hrefs).toEqual(adminRouteHrefs());
  });

  it("finds admin routes on disk (guards against a wrong directory path)", () => {
    expect(adminRouteHrefs()).toContain("/internal/admin/news");
    expect(adminRouteHrefs().length).toBeGreaterThanOrEqual(7);
  });

  it("includes news management, which the sidebar used to miss", () => {
    expect(getAdminPages().map((p) => p.label)).toContain("お知らせ管理");
  });

  it("has no duplicate href or label", () => {
    const pages = getAdminPages();
    expect(new Set(pages.map((p) => p.href)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.label)).size).toBe(pages.length);
  });

  it("does not list the portal top page itself", () => {
    expect(getAdminPages().map((p) => p.href)).not.toContain(ADMIN_PORTAL_HREF);
  });

  it("fills in the label, description and gradient of every page", () => {
    for (const page of getAdminPages()) {
      expect(page.label).not.toBe("");
      expect(page.description).not.toBe("");
      expect(page.gradient).toMatch(/^from-\S+ to-\S+$/);
    }
  });

  it("hides the developer tools in production and keeps the rest in the same order", () => {
    const dev = getAdminPages().map((p) => p.href);
    mocks.isProduction.mockReturnValue(true);
    const prod = getAdminPages().map((p) => p.href);

    expect(dev).toContain("/internal/admin/dev-tools");
    expect(prod).not.toContain("/internal/admin/dev-tools");
    expect(prod).toEqual(dev.filter((h) => h !== "/internal/admin/dev-tools"));
  });
});
