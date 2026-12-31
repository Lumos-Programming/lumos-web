import Link from "next/link";
import { getLeaderHref, type Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** リーダー名。Discord ID があればメンバーページへのリンクにする */
export function ProjectLeaderLink({
  project,
  className,
}: {
  project: Pick<Project, "leaderId" | "leaderName">;
  className?: string;
}) {
  const href = getLeaderHref(project);
  const label = `👤 ${project.leaderName}`;

  if (!href) {
    return (
      <span className={cn("inline-block font-medium", className)}>{label}</span>
    );
  }
  return (
    <Link
      href={href}
      className={cn(
        "inline-block text-accent-foreground hover:text-accent-foreground/80 font-medium transition-colors",
        className,
      )}
    >
      {label}
    </Link>
  );
}
