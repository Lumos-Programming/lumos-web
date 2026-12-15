import { describe, expect, it } from "vitest";
import type { AdminMemberRow } from "./actions";
import {
  EMPTY_FILTERS,
  UNSET,
  filterMembers,
  getActiveFilters,
  getFacultyFilterOptions,
  getGenderFilterOptions,
  getInterestFilterOptions,
  getLineFilterOptions,
  getMemberStatus,
  getMemberTypeFilterOptions,
  getStatusFilterOptions,
  getYearFilterOptions,
  getYearsForMemberTypes,
  updateFacet,
} from "./member-filter";

function row(overrides: Partial<AdminMemberRow>): AdminMemberRow {
  return {
    discordId: "id",
    discordUsername: "user",
    lastName: "山田",
    firstName: "花子",
    nickname: "",
    studentId: "",
    interests: [],
    hasLine: false,
    onboardingCompleted: true,
    optedOut: false,
    createdAt: "",
    ...overrides,
  };
}

const empty = {
  query: "",
  types: new Set<string>(),
  years: new Set<string>(),
  faculties: new Set<string>(),
  statuses: new Set<string>(),
  interests: new Set<string>(),
  line: new Set<string>(),
  genders: new Set<string>(),
};

describe("getYearFilterOptions", () => {
  it("lists every known grade in the selectable order", () => {
    const values = getYearFilterOptions([]).map((o) => o.value);
    expect(values).toEqual([
      "学部1年",
      "学部2年",
      "学部3年",
      "学部4年",
      "修士1年",
      "修士2年",
      "博士1年",
      "博士2年",
      "博士3年",
      "1年目",
      "2年目",
      "3年目",
      "4年目",
      "5年目",
      "6年目",
    ]);
  });

  it("appends values found in the data that are not known grades", () => {
    const options = getYearFilterOptions([
      row({ year: "研究生" }),
      row({ year: "学部1年" }),
      row({ year: "研究生" }),
    ]);
    const values = options.map((o) => o.value);
    expect(values.filter((v) => v === "研究生")).toHaveLength(1);
    expect(values.at(-1)).toBe("研究生");
  });

  it("adds a 未設定 option only when some member has no grade", () => {
    expect(
      getYearFilterOptions([row({ year: "学部1年" })]).some(
        (o) => o.value === UNSET,
      ),
    ).toBe(false);

    const options = getYearFilterOptions([row({ year: undefined })]);
    expect(options.at(-1)).toEqual({ value: UNSET, label: "未設定" });
  });
});

describe("getMemberTypeFilterOptions", () => {
  it("lists only the known types when every member has one", () => {
    const options = getMemberTypeFilterOptions([row({ memberType: "院生" })]);
    expect(options.map((o) => o.value)).toEqual([
      "学部生",
      "院生",
      "その他",
      "卒業生",
    ]);
  });

  it("adds 未設定 when some member has no type", () => {
    for (const memberType of [undefined, ""]) {
      const options = getMemberTypeFilterOptions([row({ memberType })]);
      expect(options.at(-1)).toEqual({ value: UNSET, label: "未設定" });
    }
  });
});

describe("filterMembers", () => {
  const members = [
    row({ discordId: "a", memberType: "学部生", year: "学部1年" }),
    row({ discordId: "b", memberType: "学部生", year: "学部2年" }),
    row({ discordId: "c", memberType: "院生", year: "修士1年" }),
    row({ discordId: "d", memberType: "卒業生", year: undefined }),
  ];
  const ids = (rows: AdminMemberRow[]) => rows.map((r) => r.discordId);

  it("returns everyone when no filter is selected", () => {
    expect(ids(filterMembers(members, empty))).toEqual(["a", "b", "c", "d"]);
  });

  it("matches any of the selected grades (OR within a category)", () => {
    const years = new Set(["学部1年", "修士1年"]);
    expect(ids(filterMembers(members, { ...empty, years }))).toEqual([
      "a",
      "c",
    ]);
  });

  it("matches members without a grade via 未設定", () => {
    const years = new Set([UNSET]);
    expect(ids(filterMembers(members, { ...empty, years }))).toEqual(["d"]);
  });

  it("matches members without a type via 未設定", () => {
    const untyped = [
      ...members,
      row({ discordId: "e", memberType: undefined }),
      row({ discordId: "f", memberType: "" }),
    ];
    const types = new Set(["院生", UNSET]);
    expect(ids(filterMembers(untyped, { ...empty, types }))).toEqual([
      "c",
      "e",
      "f",
    ]);
  });

  it("requires every category to match (AND across categories)", () => {
    const filters = {
      ...empty,
      types: new Set(["院生"]),
      years: new Set(["学部1年", "修士1年"]),
    };
    expect(ids(filterMembers(members, filters))).toEqual(["c"]);
  });

  it("combines the text search with the chip filters", () => {
    const named = [
      row({ discordId: "x", nickname: "taro", year: "学部1年" }),
      row({ discordId: "y", nickname: "taro", year: "学部2年" }),
    ];
    const filters = { ...empty, query: "TARO", years: new Set(["学部1年"]) };
    expect(ids(filterMembers(named, filters))).toEqual(["x"]);
  });
});

describe("getFacultyFilterOptions", () => {
  it("lists faculties, then graduate schools, in the selectable order", () => {
    const values = getFacultyFilterOptions([]).map((o) => o.value);
    expect(values).toEqual([
      "教育学部",
      "経済学部",
      "経営学部",
      "理工学部",
      "都市科学部",
      "教育学研究科",
      "国際社会科学府",
      "理工学府",
      "環境情報学府",
      "都市イノベーション学府",
    ]);
  });

  it("appends unknown faculties and 未設定 found in the data", () => {
    const options = getFacultyFilterOptions([
      row({ faculty: "他大学" }),
      row({ faculty: undefined }),
    ]);
    expect(options.slice(-2)).toEqual([
      { value: "他大学", label: "他大学" },
      { value: UNSET, label: "未設定" },
    ]);
  });
});

describe("getMemberStatus", () => {
  it("prefers 退会済 over the onboarding state", () => {
    expect(
      getMemberStatus(row({ optedOut: true, onboardingCompleted: true })),
    ).toBe("optedOut");
  });

  it("distinguishes 登録済 from 未完了", () => {
    expect(getMemberStatus(row({ onboardingCompleted: true }))).toBe(
      "registered",
    );
    expect(getMemberStatus(row({ onboardingCompleted: false }))).toBe(
      "incomplete",
    );
  });
});

describe("getStatusFilterOptions", () => {
  it("lists only the statuses present, in a fixed order", () => {
    const options = getStatusFilterOptions([
      row({ onboardingCompleted: false }),
      row({ onboardingCompleted: true }),
    ]);
    expect(options).toEqual([
      { value: "registered", label: "登録済" },
      { value: "incomplete", label: "未完了" },
    ]);
  });
});

describe("filterMembers with faculty and status", () => {
  const members = [
    row({ discordId: "a", faculty: "理工学部", onboardingCompleted: true }),
    row({ discordId: "b", faculty: "理工学部", onboardingCompleted: false }),
    row({ discordId: "c", faculty: "経済学部", onboardingCompleted: true }),
    row({ discordId: "d", faculty: undefined, onboardingCompleted: true }),
  ];
  const ids = (rows: AdminMemberRow[]) => rows.map((r) => r.discordId);

  it("matches any of the selected faculties, including 未設定", () => {
    const faculties = new Set(["経済学部", UNSET]);
    expect(ids(filterMembers(members, { ...empty, faculties }))).toEqual([
      "c",
      "d",
    ]);
  });

  it("filters by status", () => {
    const statuses = new Set(["incomplete"]);
    expect(ids(filterMembers(members, { ...empty, statuses }))).toEqual(["b"]);
  });

  it("combines faculty and status with AND", () => {
    const filters = {
      ...empty,
      faculties: new Set(["理工学部"]),
      statuses: new Set(["registered"]),
    };
    expect(ids(filterMembers(members, filters))).toEqual(["a"]);
  });
});

describe("getInterestFilterOptions", () => {
  it("lists only tags in use: presets in the selectable order, then custom tags", () => {
    const options = getInterestFilterOptions([
      row({ interests: ["自作キーボード", "Go"] }),
      row({ interests: ["Go", "Python"] }),
    ]);
    expect(options.map((o) => o.value)).toEqual([
      "Python",
      "Go",
      "自作キーボード",
    ]);
  });

  it("adds 未設定 when some member has no interests", () => {
    const options = getInterestFilterOptions([
      row({ interests: ["Go"] }),
      row({ interests: [] }),
    ]);
    expect(options).toEqual([
      { value: "Go", label: "Go" },
      { value: UNSET, label: "未設定" },
    ]);
  });
});

describe("getLineFilterOptions", () => {
  it("lists only the link states present, in a fixed order", () => {
    expect(
      getLineFilterOptions([row({ hasLine: false }), row({ hasLine: true })]),
    ).toEqual([
      { value: "linked", label: "連携済" },
      { value: "unlinked", label: "未連携" },
    ]);
    expect(getLineFilterOptions([row({ hasLine: false })])).toEqual([
      { value: "unlinked", label: "未連携" },
    ]);
  });
});

describe("getGenderFilterOptions", () => {
  it("lists the selectable genders, with 未設定 only when needed", () => {
    expect(
      getGenderFilterOptions([row({ gender: "女性" })]).map((o) => o.value),
    ).toEqual(["男性", "女性", "その他"]);
    // プロフィール編集で空文字として保存されることがある
    expect(getGenderFilterOptions([row({ gender: "" })]).at(-1)).toEqual({
      value: UNSET,
      label: "未設定",
    });
  });
});

describe("filterMembers with interests, LINE and gender", () => {
  const members = [
    row({
      discordId: "a",
      interests: ["Go", "Python"],
      hasLine: true,
      gender: "女性",
    }),
    row({ discordId: "b", interests: ["Rust"], gender: "男性" }),
    row({ discordId: "c", interests: [], hasLine: true, gender: "" }),
    row({ discordId: "d", interests: ["Java"], gender: undefined }),
  ];
  const ids = (rows: AdminMemberRow[]) => rows.map((r) => r.discordId);

  it("matches members who have any of the selected interests", () => {
    const interests = new Set(["Python", "Rust"]);
    expect(ids(filterMembers(members, { ...empty, interests }))).toEqual([
      "a",
      "b",
    ]);
  });

  it("matches members without interests via 未設定", () => {
    const interests = new Set(["Go", UNSET]);
    expect(ids(filterMembers(members, { ...empty, interests }))).toEqual([
      "a",
      "c",
    ]);
  });

  it("filters by LINE link state", () => {
    expect(
      ids(filterMembers(members, { ...empty, line: new Set(["linked"]) })),
    ).toEqual(["a", "c"]);
    expect(
      ids(filterMembers(members, { ...empty, line: new Set(["unlinked"]) })),
    ).toEqual(["b", "d"]);
  });

  it("filters by gender, including 未設定", () => {
    const genders = new Set(["男性", UNSET]);
    expect(ids(filterMembers(members, { ...empty, genders }))).toEqual([
      "b",
      "c",
      "d",
    ]);
  });
});

describe("getYearsForMemberTypes", () => {
  it("returns every known grade when no type is selected", () => {
    expect(getYearsForMemberTypes(new Set())).toHaveLength(15);
  });

  it("returns only the grades selectable for the chosen type", () => {
    expect(getYearsForMemberTypes(new Set(["学部生"]))).toEqual([
      "学部1年",
      "学部2年",
      "学部3年",
      "学部4年",
    ]);
  });

  it("returns the union in the selectable order for several types", () => {
    expect(getYearsForMemberTypes(new Set(["その他", "院生"]))).toEqual([
      "修士1年",
      "修士2年",
      "博士1年",
      "博士2年",
      "博士3年",
      "1年目",
      "2年目",
      "3年目",
      "4年目",
      "5年目",
      "6年目",
    ]);
  });

  it("returns no grade for alumni", () => {
    expect(getYearsForMemberTypes(new Set(["卒業生"]))).toEqual([]);
  });
});

describe("getYearFilterOptions with selected types", () => {
  const members = [
    row({ memberType: "学部生", year: "研究生" }),
    row({ memberType: "院生", year: "特別" }),
    row({ memberType: "卒業生", year: undefined }),
  ];

  it("takes unknown values and 未設定 only from members of those types", () => {
    const values = getYearFilterOptions(members, new Set(["学部生"])).map(
      (o) => o.value,
    );
    expect(values).toEqual([
      "学部1年",
      "学部2年",
      "学部3年",
      "学部4年",
      "研究生",
    ]);
  });

  it("offers only the grades held by members without a type for 未設定", () => {
    const untyped = [
      ...members,
      row({ memberType: undefined, year: "学部1年" }),
      row({ memberType: "", year: undefined }),
    ];
    expect(
      getYearFilterOptions(untyped, new Set([UNSET])).map((o) => o.value),
    ).toEqual(["学部1年", UNSET]);
  });

  it("offers 未設定 for alumni", () => {
    expect(getYearFilterOptions(members, new Set(["卒業生"]))).toEqual([
      { value: UNSET, label: "未設定" },
    ]);
  });
});

describe("updateFacet", () => {
  const members = [
    row({ memberType: "学部生", year: "学部1年" }),
    row({ memberType: "院生", year: "修士1年" }),
  ];

  it("sets the given facet and keeps the others", () => {
    const next = updateFacet(
      { ...EMPTY_FILTERS, query: "taro", faculties: new Set(["理工学部"]) },
      "statuses",
      new Set(["registered"]),
      members,
    );
    expect(next.query).toBe("taro");
    expect([...next.faculties]).toEqual(["理工学部"]);
    expect([...next.statuses]).toEqual(["registered"]);
  });

  it("drops selected grades that the new types no longer offer", () => {
    const filters = {
      ...EMPTY_FILTERS,
      years: new Set(["学部1年", "修士1年"]),
    };
    const next = updateFacet(filters, "types", new Set(["院生"]), members);
    expect([...next.years]).toEqual(["修士1年"]);
  });

  it("keeps every grade when the types are cleared", () => {
    const filters = {
      ...EMPTY_FILTERS,
      types: new Set(["院生"]),
      years: new Set(["修士1年"]),
    };
    const next = updateFacet(filters, "types", new Set(), members);
    expect([...next.years]).toEqual(["修士1年"]);
  });
});

describe("getActiveFilters", () => {
  it("lists each selected value with its facet and label, in facet order", () => {
    const facets = [
      {
        key: "types" as const,
        title: "種別",
        options: [{ value: "学部生", label: "学部生" }],
      },
      {
        key: "years" as const,
        title: "学年",
        options: [{ value: UNSET, label: "未設定" }],
      },
    ];
    const filters = {
      ...EMPTY_FILTERS,
      years: new Set([UNSET]),
      types: new Set(["学部生"]),
    };
    expect(getActiveFilters(filters, facets)).toEqual([
      { key: "types", title: "種別", value: "学部生", label: "学部生" },
      { key: "years", title: "学年", value: UNSET, label: "未設定" },
    ]);
  });
});
