import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectLeaderLink } from "@/components/project-leader-link";
import {
  ARCHIVED_PROJECTS,
  CURRENT_PROJECTS,
  getProjectPath,
  getProjectStatusLabel,
  type Project,
} from "@/lib/projects";

// カード全体を個別ページへのリンクにする。カード内にはリーダーへのリンクもあり、
// <a> を入れ子にできないので、タイトルのリンクの ::after をカード全体に広げている。
function ProjectTitleLink({ project }: { project: Project }) {
  return (
    <h3 className="text-xl font-bold mb-2 text-foreground">
      <Link
        href={getProjectPath(project)}
        className="after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:outline-none focus-visible:underline"
      >
        {project.title}
      </Link>
    </h3>
  );
}

export default function ProjectsPage() {
  return (
    <>
      {/* Header Section */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 bg-gradient-primary text-white overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px] z-0"></div>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="animate-fade-in-up text-3xl md:text-5xl font-bold mb-6">
              プロジェクト
            </h1>
            <p className="animate-fade-in-up-300 text-xl font-medium">
              Lumosメンバーが取り組むプロジェクトを紹介します
            </p>
          </div>
        </div>
      </section>

      {/* Current Projects Section */}
      <section className="section-padding bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              現在のプロジェクト
            </h2>
            <p className="text-lg text-muted-foreground">
              現在Lumosメンバーが進めているプロジェクト一覧です
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {CURRENT_PROJECTS.map((project) => (
              <Card
                key={project.id}
                className="group relative overflow-hidden hover:shadow-lg focus-within:ring-2 focus-within:ring-ring transition-all duration-300 border-border bg-card flex flex-col"
              >
                <div className="aspect-video relative">
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-6 flex flex-col flex-grow">
                  <div className="mb-4">
                    <span className="inline-block bg-gradient-orange text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {getProjectStatusLabel(project)}
                    </span>
                  </div>
                  <ProjectTitleLink project={project} />
                  <p className="text-muted-foreground mb-4 flex-grow">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {/* カード全体のリンクより手前に出して、単独で押せるようにする */}
                  <div>
                    <ProjectLeaderLink
                      project={project}
                      className="relative z-10"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Archived Projects Section */}
      <section className="section-padding bg-secondary">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              アーカイブ
            </h2>
            <p className="text-lg text-muted-foreground">
              過去に完了したプロジェクト
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {ARCHIVED_PROJECTS.map((project) => (
              <Card
                key={project.id}
                className="group relative overflow-hidden hover:shadow-lg focus-within:ring-2 focus-within:ring-ring transition-all duration-300 border-border bg-card"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="aspect-square md:aspect-auto md:w-48 relative flex-shrink-0">
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 192px, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="p-6 flex flex-col flex-grow">
                    <p className="text-sm text-muted-foreground mb-2">
                      {getProjectStatusLabel(project)}
                    </p>
                    <ProjectTitleLink project={project} />
                    <p className="text-muted-foreground mb-4 flex-grow">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="bg-background text-foreground text-xs px-2 py-1 rounded border border-border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div>
                      <ProjectLeaderLink
                        project={project}
                        className="relative z-10"
                      />
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-secondary">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl font-bold mb-6 text-foreground">
            プロジェクトに参加しませんか？
          </h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto text-muted-foreground">
            自分のスキルを活かしたり、新しいことに挑戦したり、
            <br />
            Lumosではメンバーが主体的にプロジェクトを進めています。
          </p>
        </div>
      </section>
    </>
  );
}
