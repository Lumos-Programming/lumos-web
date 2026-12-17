import {
  BellRing,
  CalendarClock,
  CalendarDays,
  Newspaper,
  RefreshCw,
  UserCog,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { isProduction } from "@/lib/env";

export type AdminPage = {
  href: string;
  icon: LucideIcon;
  label: string;
  /** 管理者ポータルのカードに出す説明 */
  description: string;
  /** 管理者ポータルのカードのアイコン背景（Tailwind のグラデーション） */
  gradient: string;
};

export const ADMIN_PORTAL_HREF = "/internal/admin";

// 管理者ポータルのカードとサイドバーの「管理」は、どちらもこの一覧から作る。
// 管理ページ（app/internal/(protected)/admin/<名前>/page.tsx）を足したらここにも足す。
// 足し忘れは admin-pages.test.ts が検出する。
const ADMIN_PAGES: readonly AdminPage[] = [
  {
    href: "/internal/admin/members",
    icon: UserCog,
    label: "メンバー管理",
    description: "登録メンバーの確認・編集を行います",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    href: "/internal/admin/news",
    icon: Newspaper,
    label: "お知らせ管理",
    description: "Lumos公式のお知らせを作成・公開します",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    href: "/internal/admin/events",
    icon: CalendarDays,
    label: "イベント管理",
    description: "サークル内イベントを登録・編集します",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    href: "/internal/admin/notifications",
    icon: BellRing,
    label: "登録案内通知",
    description: "未登録メンバーへDiscord DMを送信します",
    gradient: "from-orange-500 to-amber-500",
  },
  {
    href: "/internal/admin/role-sync",
    icon: RefreshCw,
    label: "Discordロール同期/付与",
    description: "登録情報をもとにロールを一括同期します",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    href: "/internal/admin/role-assignment",
    icon: CalendarClock,
    label: "参加日時によるロール付与",
    description: "参加日時を指定して対象者にロールを付与します",
    gradient: "from-purple-500 to-indigo-500",
  },
];

/** 本番環境では出さないページ */
const DEV_ONLY_ADMIN_PAGES: readonly AdminPage[] = [
  {
    href: "/internal/admin/dev-tools",
    icon: Wrench,
    label: "開発者ツール",
    description: "開発環境用の管理・検証ツールを開きます",
    gradient: "from-slate-500 to-zinc-600",
  },
];

/** いまの環境で表示する管理ページ。並び順がカードとサイドバーの並び順になる */
export function getAdminPages(): readonly AdminPage[] {
  return isProduction()
    ? ADMIN_PAGES
    : [...ADMIN_PAGES, ...DEV_ONLY_ADMIN_PAGES];
}
