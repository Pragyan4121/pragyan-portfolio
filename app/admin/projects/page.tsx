"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

type SlideForm = {
  title: string;
  description: string;
  imageUrl: string;
};

type ProjectForm = {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  category: string;
  status: string;
  technologies: string;
  projectUrl: string;
  githubUrl: string;
  sortOrder: number;
  featured: boolean;
  published: boolean;
  slides: SlideForm[];
};

type Technology = {
  id: number;
  name: string;
};

type ExistingProjectSlide = {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

type ExistingProject = {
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
  slides: ExistingProjectSlide[];
};

const emptyForm: ProjectForm = {
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  category: "",
  status: "In Development",
  technologies: "",
  projectUrl: "",
  githubUrl: "",
  sortOrder: 0,
  featured: false,
  published: true,
  slides: [
    {
      title: "",
      description: "",
      imageUrl: "",
    },
  ],
};

export default function AdminProjectsPage() {
  const [form, setForm] = useState<ProjectForm>(emptyForm);

  const [projects, setProjects] = useState<ExistingProject[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(true);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const projectCount = useMemo(() => projects.length, [projects]);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoadingProjects(true);
      setError("");

      const response = await fetch("/api/admin/projects", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load projects.");
      }

      setProjects(data.projects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load projects.");
    } finally {
      setLoadingProjects(false);
    }
  }

  function updateField<K extends keyof ProjectForm>(
    field: K,
    value: ProjectForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleTitleChange(value: string) {
    setForm((current) => {
      const currentGeneratedSlug = generateSlug(current.title);

      const shouldUpdateSlug =
        current.slug === "" || current.slug === currentGeneratedSlug;

      return {
        ...current,
        title: value,
        slug: shouldUpdateSlug ? generateSlug(value) : current.slug,
      };
    });
  }

  function addSlide() {
    setForm((current) => ({
      ...current,
      slides: [
        ...current.slides,
        {
          title: "",
          description: "",
          imageUrl: "",
        },
      ],
    }));
  }

  function removeSlide(index: number) {
    setForm((current) => ({
      ...current,

      slides:
        current.slides.length === 1
          ? current.slides
          : current.slides.filter((_, currentIndex) => currentIndex !== index),
    }));
  }

  function updateSlide(index: number, field: keyof SlideForm, value: string) {
    setForm((current) => ({
      ...current,

      slides: current.slides.map((slide, currentIndex) =>
        currentIndex === index
          ? {
              ...slide,
              [field]: value,
            }
          : slide,
      ),
    }));
  }

  function resetForm() {
    setForm({
      ...emptyForm,

      slides: [
        {
          title: "",
          description: "",
          imageUrl: "",
        },
      ],
    });

    setEditingId(null);
    setMessage("");
    setError("");
  }

  function startEditing(project: ExistingProject) {
    setEditingId(project.id);

    setMessage("");
    setError("");

    setForm({
      title: project.title,

      slug: project.slug,

      subtitle: project.subtitle || "",

      description: project.description || "",

      category: project.category || "",

      status: project.status || "In Development",

      technologies: project.technologies
        .map((technology) => technology.name)
        .join(", "),

      projectUrl: project.projectUrl || "",

      githubUrl: project.githubUrl || "",

      sortOrder: project.sortOrder || 0,

      featured: project.featured,

      published: project.published,

      slides:
        project.slides.length > 0
          ? project.slides.map((slide) => ({
              title: slide.title,
              description: slide.description || "",
              imageUrl: slide.imageUrl || "",
            }))
          : [
              {
                title: "",
                description: "",
                imageUrl: "",
              },
            ],
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const technologies = form.technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const slides = form.slides
        .map((slide) => ({
          title: slide.title.trim(),
          description: slide.description.trim(),
          imageUrl: slide.imageUrl.trim(),
        }))
        .filter((slide) => slide.title.length > 0);

      const requestBody = {
        title: form.title,
        slug: form.slug,
        subtitle: form.subtitle,
        description: form.description,
        category: form.category,
        status: form.status,
        technologies,
        projectUrl: form.projectUrl,
        githubUrl: form.githubUrl,
        sortOrder: form.sortOrder,
        featured: form.featured,
        published: form.published,
        slides,
      };

      const editing = editingId !== null;

      const response = await fetch(
        editing ? `/api/admin/projects/${editingId}` : "/api/admin/projects",
        {
          method: editing ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(requestBody),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (editing
              ? "Unable to update project."
              : "Unable to create project."),
        );
      }

      setMessage(
        editing
          ? "Project updated successfully."
          : "Project created successfully.",
      );

      await loadProjects();

      setForm({
        ...emptyForm,
        slides: [
          {
            title: "",
            description: "",
            imageUrl: "",
          },
        ],
      });

      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(project: ExistingProject) {
    const confirmed = window.confirm(
      `Delete "${project.title}"?\n\nThis will also delete its technologies and project slides.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(project.id);
      setError("");
      setMessage("");

      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete project.");
      }

      if (editingId === project.id) {
        resetForm();
      }

      setMessage(`"${project.title}" deleted successfully.`);

      await loadProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete project.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* BACK */}

        <a
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </a>

        {/* HEADER */}

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
              Project Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {editingId ? "Edit Project" : "Projects"}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Create, update, publish and manage your project albums without
              changing the source code.
            </p>
          </div>

          <div className="flex gap-3">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-white/60 transition hover:bg-white/[0.07] hover:text-white"
              >
                <X size={16} />
                Cancel Edit
              </button>
            )}

            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-3">
              <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                Total Projects
              </p>

              <p className="mt-1 text-2xl font-semibold">{projectCount}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_0.75fr]">
          {/* =================================
              PROJECT FORM
          ================================= */}

          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {editingId ? "Update Project" : "Project Information"}
                  </h2>

                  {editingId && (
                    <p className="mt-1 text-sm text-cyan-200/50">
                      Editing project ID {editingId}
                    </p>
                  )}
                </div>

                {editingId && (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.05] text-cyan-200">
                    <Edit3 size={18} />
                  </div>
                )}
              </div>

              <div className="mt-6 grid gap-5">
                <Field
                  label="Project Title"
                  value={form.title}
                  required
                  onChange={handleTitleChange}
                  placeholder="Dwaar Sewa"
                />

                <Field
                  label="Slug"
                  value={form.slug}
                  required
                  onChange={(value) => updateField("slug", value)}
                  placeholder="dwaar-sewa"
                />

                <Field
                  label="Subtitle"
                  value={form.subtitle}
                  onChange={(value) => updateField("subtitle", value)}
                  placeholder="Home Services Platform"
                />

                <TextArea
                  label="Description"
                  value={form.description}
                  onChange={(value) => updateField("description", value)}
                  rows={5}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Category"
                    value={form.category}
                    onChange={(value) => updateField("category", value)}
                    placeholder="Web Application"
                  />

                  <Field
                    label="Status"
                    value={form.status}
                    onChange={(value) => updateField("status", value)}
                    placeholder="In Development"
                  />
                </div>

                <Field
                  label="Technologies"
                  value={form.technologies}
                  onChange={(value) => updateField("technologies", value)}
                  placeholder="PHP, MySQL, JavaScript"
                />

                <p className="-mt-3 text-xs text-white/25">
                  Separate technologies with commas.
                </p>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Project URL"
                    value={form.projectUrl}
                    onChange={(value) => updateField("projectUrl", value)}
                    placeholder="https://..."
                  />

                  <Field
                    label="GitHub URL"
                    value={form.githubUrl}
                    onChange={(value) => updateField("githubUrl", value)}
                    placeholder="https://github.com/..."
                  />
                </div>

                <Field
                  label="Sort Order"
                  type="number"
                  value={String(form.sortOrder)}
                  onChange={(value) =>
                    updateField("sortOrder", Number(value) || 0)
                  }
                />

                <div className="flex flex-wrap gap-4">
                  <Toggle
                    label="Featured Project"
                    checked={form.featured}
                    onChange={(value) => updateField("featured", value)}
                  />

                  <Toggle
                    label="Published"
                    checked={form.published}
                    onChange={(value) => updateField("published", value)}
                  />
                </div>
              </div>
            </section>

            {/* PROJECT ALBUM */}

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Project Album</h2>

                  <p className="mt-1 text-sm text-white/35">
                    Each slide can later hold a screenshot, feature or
                    development update.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addSlide}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/65 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <Plus size={16} />
                  Add Slide
                </button>
              </div>

              <div className="mt-7 space-y-5">
                {form.slides.map((slide, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Slide {index + 1}</p>

                        <p className="mt-1 text-xs text-white/25">
                          Display position {index + 1}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSlide(index)}
                        disabled={form.slides.length === 1}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-white/30 transition hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-20"
                        aria-label={`Remove slide ${index + 1}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="mt-5 grid gap-4">
                      <Field
                        label="Slide Title"
                        value={slide.title}
                        onChange={(value) => updateSlide(index, "title", value)}
                        placeholder="Admin & Reporter Roles"
                      />

                      <TextArea
                        label="Slide Description"
                        value={slide.description}
                        onChange={(value) =>
                          updateSlide(index, "description", value)
                        }
                        rows={3}
                      />

                      <Field
                        label="Image Path / URL"
                        value={slide.imageUrl}
                        onChange={(value) =>
                          updateSlide(index, "imageUrl", value)
                        }
                        placeholder="/projects/sajha-chautari/dashboard.jpg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* STATUS MESSAGES */}

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {message && (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-5 py-4 text-sm text-emerald-200">
                <CheckCircle2 size={18} />
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 font-semibold text-[#07111F] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : editingId ? (
                <Edit3 size={18} />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? editingId
                  ? "Updating Project..."
                  : "Creating Project..."
                : editingId
                  ? "Update Project"
                  : "Create Project"}
            </button>
          </form>

          {/* =================================
              EXISTING PROJECTS
          ================================= */}

          <section className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6 xl:sticky xl:top-8">
            <h2 className="text-xl font-semibold">Existing Projects</h2>

            <p className="mt-2 text-sm text-white/35">
              Select a project to edit, or remove projects you no longer want.
            </p>

            <div className="mt-6 space-y-4">
              {loadingProjects ? (
                <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/[0.07] py-12 text-sm text-white/35">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading projects...
                </div>
              ) : projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-5 py-10 text-center">
                  <p className="text-sm text-white/30">
                    No projects added yet.
                  </p>
                </div>
              ) : (
                projects.map((project) => (
                  <div
                    key={project.id}
                    className={`rounded-2xl border p-5 transition ${
                      editingId === project.id
                        ? "border-cyan-300/25 bg-cyan-300/[0.04]"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium">{project.title}</p>

                        <p className="mt-1 text-xs text-white/35">
                          {project.category || "No category"}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                          project.published
                            ? "bg-emerald-400/10 text-emerald-200"
                            : "bg-white/[0.05] text-white/35"
                        }`}
                      >
                        {project.published ? "Published" : "Draft"}
                      </span>
                    </div>

                    <p className="mt-4 text-xs text-cyan-200/50">
                      {project.status}
                    </p>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/35">
                      {project.description || "No description"}
                    </p>

                    {project.technologies.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.technologies.map((technology) => (
                          <span
                            key={technology.id}
                            className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-white/35"
                          >
                            {technology.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <div>
                        <p className="text-xs text-white/25">
                          {project.slides.length}{" "}
                          {project.slides.length === 1 ? "slide" : "slides"}
                        </p>

                        {project.featured && (
                          <p className="mt-1 text-xs text-cyan-200/50">
                            Featured
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEditing(project)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                          aria-label={`Edit ${project.title}`}
                        >
                          <Edit3 size={16} />
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === project.id}
                          onClick={() => deleteProject(project)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                          aria-label={`Delete ${project.title}`}
                        >
                          {deletingId === project.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/50">{label}</label>

      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/50">{label}</label>

      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4"
      />

      <span className="text-sm text-white/55">{label}</span>
    </label>
  );
}
