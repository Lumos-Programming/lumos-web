import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailEyecatch } from "@/components/detail-eyecatch";
import { ProjectLeaderLink } from "@/components/project-leader-link";
import {
  ALL_PROJECTS,
  getProjectByParam,
  getProjectStatusLabel,
} from "@/lib/projects";

// プロジェクトは lib/projects.ts に固定で持っているので、ビルド時に全ページを生成する。
// 一覧にない id は 404 にする。
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_PROJECTS.map((project) => ({ id: String(project.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProjectByParam(id);
  if (!project) return { title: "プロジェクト" };
  return { title: project.title, description: project.description };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProjectByParam(id);

  if (!project) {
    notFound();
  }

  return (
    <>
      {/* Header Section: お知らせの個別ページ（NewsArticleHeader）と同じ見た目にそろえる */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-24 bg-primary text-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto">
            <Link
              href="/projects"
              className="inline-flex items-center text-white/80 hover:text-white mb-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              プロジェクト一覧に戻る
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {project.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center">
                <Tag className="mr-2 h-4 w-4" />
                <span className="bg-accent/20 text-white px-2 py-0.5 rounded-full">
                  {getProjectStatusLabel(project)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto">
            <DetailEyecatch src={project.image} alt={project.title} />

            <p className="text-lg text-foreground leading-relaxed whitespace-pre-line">
              {project.description}
            </p>

            <dl className="mt-10 space-y-6">
              {project.technologies.length > 0 && (
                <div>
                  <dt className="text-sm font-semibold text-muted-foreground mb-2">
                    使用技術
                  </dt>
                  <dd className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="bg-secondary text-secondary-foreground text-sm px-3 py-1 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-semibold text-muted-foreground mb-2">
                  リーダー
                </dt>
                <dd>
                  <ProjectLeaderLink project={project} />
                </dd>
              </div>
            </dl>

            <div className="mt-12 pt-8 border-t">
              <Button asChild variant="outline">
                <Link href="/projects">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  プロジェクト一覧に戻る
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
