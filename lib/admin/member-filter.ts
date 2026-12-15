import {
  FACULTIES,
  GRADUATE_SCHOOLS,
  MEMBER_TYPES,
  SCHOOL_YEARS,
  SCHOOL_YEARS_BY_MEMBER_TYPE,
  type MemberType,
} from "@/types/profile";
import type { AdminMemberRow } from "./actions";

/** 値が未設定のメンバー（卒業生の学年など）を選ぶためのフィルタ値 */
export const UNSET = "__unset__";

export type FilterOption = { value: string; label: string };

export type MemberStatus = "registered" | "incomplete" | "optedOut";

const STATUS_LABELS: Record<MemberStatus, string> = {
  registered: "登録済",
  incomplete: "未完了",
  optedOut: "退会済",
};

export type MemberFilters = {
  query: string;
  // 各カテゴリとも 空 = 絞り込まない。UNSET で未設定を選ぶ
  types: ReadonlySet<string>;
  years: ReadonlySet<string>;
  faculties: ReadonlySet<string>;
  statuses: ReadonlySet<string>;
};

/** チップで絞り込むカテゴリ（検索語以外） */
export type FacetKey = Exclude<keyof MemberFilters, "query">;

export type Facet = {
  key: FacetKey;
  title: string;
  options: FilterOption[];
};

export type ActiveFilter = {
  key: FacetKey;
  title: string;
  value: string;
  label: string;
};

export const EMPTY_FILTERS: MemberFilters = {
  query: "",
  types: new Set(),
  years: new Set(),
  faculties: new Set(),
  statuses: new Set(),
};

export function getMemberStatus(m: AdminMemberRow): MemberStatus {
  if (m.optedOut) return "optedOut";
  return m.onboardingCompleted ? "registered" : "incomplete";
}

export function getStatusLabel(status: MemberStatus): string {
  return STATUS_LABELS[status];
}

function isMemberType(value: string): value is MemberType {
  return (MEMBER_TYPES as readonly string[]).includes(value);
}

/**
 * 選択中の種別で選べる学年（和集合）を選択画面と同じ順で返す。
 * 種別が未選択ならすべての学年。
 */
export function getYearsForMemberTypes(
  types: ReadonlySet<string>,
): readonly string[] {
  if (types.size === 0) return SCHOOL_YEARS;
  const allowed = new Set<string>(
    [...types]
      .filter(isMemberType)
      .flatMap((t) => SCHOOL_YEARS_BY_MEMBER_TYPE[t]),
  );
  return SCHOOL_YEARS.filter((y) => allowed.has(y));
}

/**
 * 既知の値を選択画面と同じ順で並べ、データ中にある想定外の値と
 * 「未設定」を末尾に足す。
 */
function buildOptions(
  known: readonly string[],
  values: readonly (string | undefined)[],
): FilterOption[] {
  const knownSet = new Set(known);
  const unknown = new Set<string>();
  let hasUnset = false;
  for (const v of values) {
    if (!v) hasUnset = true;
    else if (!knownSet.has(v)) unknown.add(v);
  }

  return [
    ...known.map((v) => ({ value: v, label: v })),
    ...[...unknown].sort().map((v) => ({ value: v, label: v })),
    ...(hasUnset ? [{ value: UNSET, label: "未設定" }] : []),
  ];
}

export function getMemberTypeFilterOptions(
  members: readonly AdminMemberRow[],
): FilterOption[] {
  return buildOptions(
    MEMBER_TYPES,
    members.map((m) => m.memberType),
  );
}

/**
 * 学年フィルタの選択肢。種別が選ばれていれば、その種別の学年と、
 * その種別のメンバーが持つ想定外の値・未設定だけを出す。
 */
export function getYearFilterOptions(
  members: readonly AdminMemberRow[],
  types: ReadonlySet<string> = new Set(),
): FilterOption[] {
  const scoped =
    types.size === 0
      ? members
      : members.filter((m) => types.has(m.memberType || UNSET));
  return buildOptions(
    getYearsForMemberTypes(types),
    scoped.map((m) => m.year),
  );
}

export function getFacultyFilterOptions(
  members: readonly AdminMemberRow[],
): FilterOption[] {
  return buildOptions(
    [...FACULTIES, ...GRADUATE_SCHOOLS],
    members.map((m) => m.faculty),
  );
}

/** データに存在するステータスだけを固定順で返す（タブごとに出るものが違うため） */
export function getStatusFilterOptions(
  members: readonly AdminMemberRow[],
): FilterOption[] {
  const present = new Set(members.map(getMemberStatus));
  return (Object.keys(STATUS_LABELS) as MemberStatus[])
    .filter((s) => present.has(s))
    .map((s) => ({ value: s, label: STATUS_LABELS[s] }));
}

/**
 * 1カテゴリの選択を差し替える。種別が変わったときは、新しい種別では
 * 選べなくなった学年の選択を外す（上位フィルタに従属する下位フィルタ）。
 */
export function updateFacet(
  filters: MemberFilters,
  key: FacetKey,
  values: ReadonlySet<string>,
  members: readonly AdminMemberRow[],
): MemberFilters {
  const next = { ...filters, [key]: new Set(values) };
  if (key === "types" && next.years.size > 0) {
    const valid = new Set(
      getYearFilterOptions(members, next.types).map((o) => o.value),
    );
    next.years = new Set([...next.years].filter((y) => valid.has(y)));
  }
  return next;
}

/** 適用中の条件を、カテゴリの並び順・各カテゴリの選択肢の並び順で列挙する */
export function getActiveFilters(
  filters: MemberFilters,
  facets: readonly Facet[],
): ActiveFilter[] {
  return facets.flatMap((facet) => {
    const selected = filters[facet.key];
    const labels = new Map(facet.options.map((o) => [o.value, o.label]));
    const ordered = [
      ...facet.options.map((o) => o.value).filter((v) => selected.has(v)),
      ...[...selected].filter((v) => !labels.has(v)),
    ];
    return ordered.map((value) => ({
      key: facet.key,
      title: facet.title,
      value,
      label: labels.get(value) ?? (value === UNSET ? "未設定" : value),
    }));
  });
}

function matchesQuery(m: AdminMemberRow, q: string): boolean {
  return (
    `${m.lastName}${m.firstName}`.includes(q) ||
    m.nickname.toLowerCase().includes(q) ||
    m.discordUsername.toLowerCase().includes(q) ||
    (m.discordHandle ?? "").toLowerCase().includes(q) ||
    m.studentId.includes(q)
  );
}

function matchesChips(selected: ReadonlySet<string>, value: string): boolean {
  return selected.size === 0 || selected.has(value);
}

/** カテゴリ内は OR、カテゴリ間（種別・学年・学部/学府・ステータス・検索語）は AND */
export function filterMembers(
  members: readonly AdminMemberRow[],
  { query, types, years, faculties, statuses }: MemberFilters,
): AdminMemberRow[] {
  const q = query.trim().toLowerCase();
  return members.filter(
    (m) =>
      matchesChips(types, m.memberType || UNSET) &&
      matchesChips(years, m.year || UNSET) &&
      matchesChips(faculties, m.faculty || UNSET) &&
      matchesChips(statuses, getMemberStatus(m)) &&
      (!q || matchesQuery(m, q)),
  );
}
