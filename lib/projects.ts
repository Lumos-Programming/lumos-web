// プロジェクト一覧（/projects）と個別ページ（/projects/[id]）で共有するデータ。
// id は個別ページの URL に使うため、一度公開したら変更・再利用しない。

type ProjectBase = {
  id: number;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  /** リーダーの Discord ID。メンバーページに載っていない場合は空文字 */
  leaderId: string;
  leaderName: string;
};

export type CurrentProject = ProjectBase & {
  kind: "current";
  status: "進行中" | "計画中";
};

export type ArchivedProject = ProjectBase & {
  kind: "archived";
  /** 表示用の完了時期（例: "2025年12月"） */
  completedDate: string;
};

export type Project = CurrentProject | ArchivedProject;

const DEFAULT_IMAGE = "/assets/Lumoslogo.png";

// 現在のプロジェクト
export const CURRENT_PROJECTS: readonly CurrentProject[] = [
  {
    kind: "current",
    id: 1,
    title: "Unityゲーム開発",
    description:
      "Unityでまったりとゲームを作ります！チーム開発をしたい人、ゲーム制作に触れてみたい人、Unityを学びたい人大歓迎！",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["Unity", "C#", "Blender"],
    leaderId: "946721772777123861",
    leaderName: "ぶりけのあっちょん",
  },
  {
    kind: "current",
    id: 2,
    title: "機械学習プロジェクト",
    description:
      "「何ができるのか」から「何を創り出すか」へ ― 機械学習をアクティブに体感し、新たな価値を生み出そう！",
    image:
      "https://storage.googleapis.com/lumos-web-profile-data/20260405_MLProject_TN_v1.jpg",
    status: "計画中",
    technologies: ["Python", "PyTorch"],
    leaderId: "1233034908662890568",
    leaderName: "坪井 一馬",
  },
  {
    kind: "current",
    id: 3,
    title: "TryHackMeプロジェクト",
    description:
      "TryHackMeというセキュリティ学習サイトの利用を中心に、セキュリティ関連の話題でワイワイする会です。",
    image:
      "https://storage.googleapis.com/lumos-web-profile-data/tryhackmeproject.jpg",
    status: "計画中",
    technologies: ["Kali Linux", "Burp Suite", "Metasploit"],
    leaderId: "706873888461684866",
    leaderName: "Shion",
  },
  {
    kind: "current",
    id: 4,
    title: "モブプロ",
    description:
      "Lumosのメンバー全員で、サークルサイトの開発に取り組むモブプログラミングを9月に開催します。実際にコードを書きながら、開発の進め方やコードレビューの方法を学び、メンバー全員が開発とレビューに参加できる状態を目指します。",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["Next.js", "TypeScript", "CSS", "Firebase", "React"],
    leaderId: "967802261201887242",
    leaderName: "しゅん",
  },
  {
    kind: "current",
    id: 5,
    title: "ポッドキャスト Lupod",
    description:
      "テックな話題やLumos のサークル情報などをゆるい雑談形式でお届けするポッドキャストを始めました！",
    image:
      "https://storage.googleapis.com/lumos-ynu-profile-prd/news/d0b52c19-9530-4900-b7c4-12b3b23f4ac6.webp",
    status: "進行中",
    technologies: ["RSS"],
    leaderId: "1233034908662890568",
    leaderName: "坪井 一馬",
  },
  {
    kind: "current",
    id: 6,
    title: "HAILS",
    description:
      "道信くん，りょうへいくん，Barusuくんの3人で作るリバーシゲームです！",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["Unity"],
    leaderId: "",
    leaderName: "林 りょうへい",
  },
  {
    kind: "current",
    id: 7,
    title: "Riddlumos",
    description:
      "Lumosの外部へのアウトプットを目的としたプロジェクトとして、技術を活かした謎解きを制作します。",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: [
      "Node.js",
      "電子工作",
      "JavaScript",
      "HTML/CSS",
      "PHP",
      "DTP",
      "Unity",
    ],
    leaderId: "",
    leaderName: "Kazuwee",
  },
  {
    kind: "current",
    id: 8,
    title: "Web構築project",
    description: "webページをグループ単位で作成するプロジェクトです！",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["HTML/CSS"],
    leaderId: "",
    leaderName: "Kinu",
  },
  {
    kind: "current",
    id: 9,
    title: "故事成語ゲームPJ",
    description: "故事成語を題材にしたゲームを作るプロジェクトです！",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["HTML/CSS"],
    leaderId: "",
    leaderName: "森 悠晟",
  },
  {
    kind: "current",
    id: 10,
    title: "インフラPJ",
    description:
      "クラウド，オンプレミスに関わらず，インフラの構築を行うプロジェクトです！",
    image: DEFAULT_IMAGE,
    status: "進行中",
    technologies: ["HTML/CSS"],
    leaderId: "",
    leaderName: "k-kanke",
  },
];

// 過去のプロジェクト（アーカイブ）
export const ARCHIVED_PROJECTS: readonly ArchivedProject[] = [
  {
    kind: "archived",
    id: 101,
    title: "初めてのプロダクト開発ゼミ",
    description:
      "生成AIをフル活用してとにかく初めてモノづくりをします。初心者あつまれ！！",
    image: "https://storage.googleapis.com/lumos-web-profile-data/hajipro.jpg",
    completedDate: "2025年12月",
    technologies: ["Next.js", "v0"],
    leaderId: "967802261201887242",
    leaderName: "しゅん",
  },
  {
    kind: "archived",
    id: 102,
    title: "応用情報プロジェクト",
    description: "4月のIPA試験に向けた勉強と情報共有のための会。",
    image: DEFAULT_IMAGE,
    completedDate: "2025年1月",
    technologies: [],
    leaderId: "967802261201887242",
    leaderName: "しゅん",
  },
];

export const ALL_PROJECTS: readonly Project[] = [
  ...CURRENT_PROJECTS,
  ...ARCHIVED_PROJECTS,
];

/**
 * URL の [id] 部分からプロジェクトを引く。
 * "1" のような10進の正整数だけを受け付け、"01" や "1.0" は別 URL として扱い見つからないものとする
 * （同じページが複数の URL で開けないようにするため）。
 */
export function getProjectByParam(param: string): Project | undefined {
  if (!/^[1-9]\d*$/.test(param)) return undefined;
  const id = Number(param);
  return ALL_PROJECTS.find((p) => p.id === id);
}

export function getProjectPath(project: Pick<Project, "id">): string {
  return `/projects/${project.id}`;
}

/** リーダーのメンバーページへのリンク。Discord ID が無ければ null */
export function getLeaderHref(
  project: Pick<Project, "leaderId">,
): string | null {
  if (!project.leaderId) return null;
  return `/members?member=${encodeURIComponent(project.leaderId)}`;
}

/** 一覧のバッジと個別ページに出す状態の文言 */
export function getProjectStatusLabel(project: Project): string {
  return project.kind === "current"
    ? project.status
    : `${project.completedDate}完了`;
}
