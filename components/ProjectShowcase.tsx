"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Newspaper,
} from "lucide-react";

type Technology = {
  id: number;
  name: string;
};

type ProjectSlide = {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

export type PublicProject = {
  id: number;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  category: string | null;
  status: string;
  featured: boolean;
  published: boolean;
  projectUrl: string | null;
  githubUrl: string | null;
  sortOrder: number;
  technologies: Technology[];
  slides: ProjectSlide[];
};

function ProjectCard({ project }: { project: PublicProject }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = project.slides || [];

  const activeSlide = slides.length > 0 ? slides[currentSlide] : null;

  function nextSlide() {
    if (slides.length <= 1) {
      return;
    }

    setCurrentSlide((current) =>
      current === slides.length - 1 ? 0 : current + 1,
    );
  }

  function previousSlide() {
    if (slides.length <= 1) {
      return;
    }

    setCurrentSlide((current) =>
      current === 0 ? slides.length - 1 : current - 1,
    );
  }

  const ProjectIcon = project.category?.toLowerCase().includes("news")
    ? Newspaper
    : FolderKanban;

  return (
    <article className="overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.025]">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT SIDE */}
        <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-11">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan-200">
                <ProjectIcon size={22} />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                {project.featured && (
                  <span className="rounded-full border border-violet-300/15 bg-violet-300/[0.05] px-3 py-1.5 text-xs text-violet-200">
                    Featured
                  </span>
                )}

                <span className="rounded-full border border-cyan-300/15 bg-cyan-300/[0.05] px-3 py-1.5 text-xs text-cyan-200">
                  {project.status}
                </span>
              </div>
            </div>

            <p className="mt-8 text-xs uppercase tracking-[0.22em] text-white/35">
              {project.category || "Digital Project"}
            </p>

            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {project.title}
            </h3>

            {project.subtitle && (
              <p className="mt-2 text-base text-cyan-200/70">
                {project.subtitle}
              </p>
            )}

            <p className="mt-6 max-w-xl leading-8 text-white/50">
              {project.description || "Project details are being prepared."}
            </p>
          </div>

          <div>
            {project.technologies.length > 0 && (
              <div className="mt-9 flex flex-wrap gap-2">
                {project.technologies.map((technology) => (
                  <span
                    key={technology.id}
                    className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5 text-xs text-white/45"
                  >
                    {technology.name}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-5">
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
                >
                  View Live Project
                  <ArrowUpRight size={16} />
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-white/45 transition hover:text-white"
                >
                  Source / GitHub
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE / ALBUM */}
        <div className="relative min-h-[460px] border-t border-white/10 bg-[#0A1626] lg:border-l lg:border-t-0">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-[15%] top-[10%] h-64 w-64 rounded-full bg-blue-500/10 blur-[90px]" />

            <div className="absolute bottom-[5%] right-[5%] h-64 w-64 rounded-full bg-violet-500/10 blur-[90px]" />
          </div>

          <div className="relative flex min-h-[460px] flex-col justify-between p-7 sm:p-10">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-[0.18em] text-white/30">
                Project Album
              </span>

              {slides.length > 0 && (
                <span className="font-mono text-sm text-white/35">
                  {String(currentSlide + 1).padStart(2, "0")} /{" "}
                  {String(slides.length).padStart(2, "0")}
                </span>
              )}
            </div>

            {activeSlide ? (
              <div className="my-auto py-10">
                <p className="text-sm font-medium text-cyan-300/65">
                  {String(currentSlide + 1).padStart(2, "0")}
                </p>

                <h4 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                  {activeSlide.title}
                </h4>

                {activeSlide.description && (
                  <p className="mt-5 max-w-xl text-base leading-8 text-white/50">
                    {activeSlide.description}
                  </p>
                )}

                <div className="mt-9 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  <div className="flex h-8 items-center gap-2 border-b border-white/10 px-4">
                    <div className="h-2 w-2 rounded-full bg-white/15" />

                    <div className="h-2 w-2 rounded-full bg-white/15" />

                    <div className="h-2 w-2 rounded-full bg-white/15" />
                  </div>

                  {activeSlide.imageUrl ? (
                    <div className="flex min-h-[300px] w-full items-center justify-center overflow-hidden bg-[#07111F] p-3 sm:min-h-[400px] lg:min-h-[460px]">
                      <Image
                        src={activeSlide.imageUrl}
                        alt={activeSlide.title}
                        width={1600}
                        height={1000}
                        sizes="(max-width: 1024px) 100vw, 700px"
                        className="max-h-[460px] h-auto w-auto max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-white/[0.025] to-transparent">
                      <p className="px-6 text-center text-sm text-white/25">
                        Screenshot coming soon
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="my-auto py-16 text-center">
                <FolderKanban size={34} className="mx-auto text-white/15" />

                <p className="mt-5 text-white/30">Project album coming soon.</p>

                <p className="mt-2 text-sm text-white/20">
                  Add slides from the admin dashboard.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-5">
              <div className="flex flex-wrap gap-2">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Go to slide ${index + 1}`}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentSlide === index
                        ? "w-8 bg-cyan-300"
                        : "w-3 bg-white/15 hover:bg-white/30"
                    }`}
                  />
                ))}
              </div>

              {slides.length > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={previousSlide}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/55 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={nextSlide}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white text-[#07111F] transition hover:scale-105"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProjectShowcase({
  projects,
}: {
  projects: PublicProject[];
}) {
  return (
    <section id="projects" className="relative z-10 px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-300/70">
              Featured Projects
            </p>

            <h2 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Ideas I&apos;m turning into
              <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                working digital products.
              </span>
            </h2>
          </div>

          <p className="max-w-md leading-7 text-white/45">
            A growing collection of products, experiments and digital solutions.
            Each project can include its own interactive album and development
            journey.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-[30px] border border-dashed border-white/10 px-6 py-20 text-center">
            <FolderKanban size={36} className="mx-auto text-white/15" />

            <p className="mt-5 text-white/40">Projects are being prepared.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
