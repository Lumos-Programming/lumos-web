export type VisibilityLevel = "private" | "internal" | "public";

export interface ProfileVisibility {
  studentId: VisibilityLevel; // 常に 'private' 固定
  nickname: VisibilityLevel;
  lastName: VisibilityLevel;
  firstName: VisibilityLevel;
  faculty: VisibilityLevel;
  currentOrg: VisibilityLevel;
  birthDate: VisibilityLevel;
  gender: VisibilityLevel;
  bio: VisibilityLevel;
  line: VisibilityLevel; // 最大 'internal'
  github: VisibilityLevel;
  x: VisibilityLevel;
  linkedin: VisibilityLevel;
  discord: VisibilityLevel;
}

export interface EnrollmentRecord {
  faculty: string;
  admissionYear: string;
  enrollmentType: EnrollmentType;
  transferYear?: string; // 編入時のみ
  graduationYear?: string; // 卒業年度（卒業生のみ）
  isCurrent: boolean;
}

export interface Profile {
  studentId: string;
  nickname: string;
  lastName: string;
  firstName: string;
  lastNameRomaji: string;
  firstNameRomaji: string;
  enrollments?: EnrollmentRecord[];
  currentOrg?: string; // 卒業生の現在の所属
  birthDate?: string; // YYYY-MM-DD
  gender?: string;
  bio: string;
  line: string;
  discord: string;
  github: string;
  x: string;
  role?: string;
  year?: string;
  interests?: string[];
  topInterests?: string[];
  visibility: ProfileVisibility;
}

export const GENDER_OPTIONS = ["男性", "女性", "その他"] as const;

export const MEMBER_TYPES = ["学部生", "院生", "その他", "卒業生"] as const;
export type MemberType = (typeof MEMBER_TYPES)[number];

// 学年（yearByFiscal の値）として選択できる値。卒業生は学年を持たない。
export const UNDERGRADUATE_YEARS = [
  "学部1年",
  "学部2年",
  "学部3年",
  "学部4年",
] as const;
export const GRADUATE_YEARS = [
  "修士1年",
  "修士2年",
  "博士1年",
  "博士2年",
  "博士3年",
] as const;
// その他（科目等履修生など）は学年の代わりに在籍年数を選ぶ
export const OTHER_MEMBER_YEARS = [
  "1年目",
  "2年目",
  "3年目",
  "4年目",
  "5年目",
  "6年目",
] as const;
export const SCHOOL_YEARS = [
  ...UNDERGRADUATE_YEARS,
  ...GRADUATE_YEARS,
  ...OTHER_MEMBER_YEARS,
] as const;
export type SchoolYear = (typeof SCHOOL_YEARS)[number];

// 種別ごとに選択できる学年。オンボーディング・プロフィール編集の選択肢と
// 管理画面の学年フィルタが同じ対応関係を使う
export const SCHOOL_YEARS_BY_MEMBER_TYPE: Record<
  MemberType,
  readonly SchoolYear[]
> = {
  学部生: UNDERGRADUATE_YEARS,
  院生: GRADUATE_YEARS,
  その他: OTHER_MEMBER_YEARS,
  卒業生: [],
};

export const ENROLLMENT_TYPES = ["入学", "編入"] as const;
export type EnrollmentType = (typeof ENROLLMENT_TYPES)[number];

export const ADMISSION_YEARS = Array.from(
  { length: new Date().getFullYear() - 2019 + 1 },
  (_, i) => String(new Date().getFullYear() - i),
);

export const FACULTIES = [
  "教育学部",
  "経済学部",
  "経営学部",
  "理工学部",
  "都市科学部",
] as const;
export const GRADUATE_SCHOOLS = [
  "教育学研究科",
  "国際社会科学府",
  "理工学府",
  "環境情報学府",
  "都市イノベーション学府",
] as const;

export function getFacultyOptions(memberType: MemberType | ""): {
  label: string;
  options: readonly string[];
} {
  switch (memberType) {
    case "学部生":
      return { label: "所属学部", options: FACULTIES };
    case "院生":
      return { label: "所属学府", options: GRADUATE_SCHOOLS };
    case "その他":
      return {
        label: "所属学部/学府",
        options: [...FACULTIES, ...GRADUATE_SCHOOLS],
      };
    case "卒業生":
      return {
        label: "最終所属学部/学府",
        options: [...FACULTIES, ...GRADUATE_SCHOOLS],
      };
    default:
      return { label: "所属学部/学府", options: [] };
  }
}
