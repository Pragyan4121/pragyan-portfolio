"use client";

import Image from "next/image";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  GripVertical,
  ImagePlus,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

const subscribeToClient = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false,
  );
}

/* =========================================================
   TYPES
========================================================= */

type SlideForm = {
  localId: string;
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

/* =========================================================
   HELPERS
========================================================= */

function createInitialSlide(): SlideForm {
  return {
    localId: "initial-slide",
    title: "",
    description: "",
    imageUrl: "",
  };
}

function createNewSlide(): SlideForm {
  return {
    localId: crypto.randomUUID(),
    title: "",
    description: "",
    imageUrl: "",
  };
}

function createEmptyForm(): ProjectForm {
  return {
    title: "",
    slug: "",
    subtitle: "",
    description: "",
    category: "",
    status: "In Development",
    technologies: "",
    projectUrl: "",
    githubUrl: "",
    featured: false,
    published: true,
    slides: [createInitialSlide()],
  };
}

/* =========================================================
   MAIN
========================================================= */

export default function AdminProjectsPage() {
  const [form, setForm] = useState<ProjectForm>(() => createEmptyForm());

  const [projects, setProjects] = useState<ExistingProject[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(true);

  const [saving, setSaving] = useState(false);

  const [reordering, setReordering] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [uploadingSlide, setUploadingSlide] = useState<string | null>(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const isClient = useIsClient();

  /* =======================================================
     DRAG SENSORS
  ======================================================= */

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const projectIds = useMemo(
    () => projects.map((project) => project.id),
    [projects],
  );

  /* =======================================================
     LOAD PROJECTS
  ======================================================= */

  useEffect(() => {
    void loadProjects();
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

  /* =======================================================
     UPDATE FORM FIELD
  ======================================================= */

  function updateField<K extends keyof ProjectForm>(
    field: K,
    value: ProjectForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  /* =======================================================
     SLUG
  ======================================================= */

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleTitleChange(value: string) {
    setForm((current) => {
      const oldGeneratedSlug = generateSlug(current.title);

      const shouldUpdateSlug =
        current.slug === "" || current.slug === oldGeneratedSlug;

      return {
        ...current,
        title: value,
        slug: shouldUpdateSlug ? generateSlug(value) : current.slug,
      };
    });
  }

  /* =======================================================
     SLIDES
  ======================================================= */

  function addSlide() {
    setForm((current) => ({
      ...current,
      slides: [...current.slides, createNewSlide()],
    }));
  }

  function removeSlide(localId: string) {
    setForm((current) => {
      if (current.slides.length === 1) {
        return current;
      }

      return {
        ...current,
        slides: current.slides.filter((slide) => slide.localId !== localId),
      };
    });
  }

  function updateSlide(
    localId: string,
    field: "title" | "description" | "imageUrl",
    value: string,
  ) {
    setForm((current) => ({
      ...current,

      slides: current.slides.map((slide) =>
        slide.localId === localId
          ? {
              ...slide,
              [field]: value,
            }
          : slide,
      ),
    }));
  }

  /* =======================================================
     SLIDE DRAG
  ======================================================= */

  function handleSlideDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setForm((current) => {
      const oldIndex = current.slides.findIndex(
        (slide) => slide.localId === active.id,
      );

      const newIndex = current.slides.findIndex(
        (slide) => slide.localId === over.id,
      );

      if (oldIndex === -1 || newIndex === -1) {
        return current;
      }

      return {
        ...current,
        slides: arrayMove(current.slides, oldIndex, newIndex),
      };
    });
  }

  /* =======================================================
     IMAGE UPLOAD
  ======================================================= */

  async function uploadSlideImage(localId: string, file: File) {
    try {
      setUploadingSlide(localId);
      setError("");
      setMessage("");

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch("/api/admin/upload/project", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to upload image.");
      }

      updateSlide(localId, "imageUrl", data.imageUrl);

      setMessage("Image uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload image.");
    } finally {
      setUploadingSlide(null);
    }
  }

  /* =======================================================
     RESET
  ======================================================= */

  function resetForm() {
    setForm({
      ...createEmptyForm(),

      slides: [
        {
          localId: crypto.randomUUID(),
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

  /* =======================================================
     EDIT
  ======================================================= */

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

      featured: project.featured,

      published: project.published,

      slides:
        project.slides.length > 0
          ? project.slides.map((slide) => ({
              localId: `existing-${slide.id}-${crypto.randomUUID()}`,
              title: slide.title,
              description: slide.description || "",
              imageUrl: slide.imageUrl || "",
            }))
          : [createNewSlide()],
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* =======================================================
     CREATE / UPDATE PROJECT
  ======================================================= */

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

      /*
       * Slide position controls the slide sort order.
       * Backend saves them as:
       * 1, 2, 3...
       */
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

        /*
         * NO sortOrder.
         * Backend manages it automatically.
         */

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
        ...createEmptyForm(),

        slides: [
          {
            localId: crypto.randomUUID(),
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

  /* =======================================================
     DELETE PROJECT
  ======================================================= */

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

  /* =======================================================
     SAVE PROJECT ORDER
  ======================================================= */

  async function saveProjectOrder(reordered: ExistingProject[]) {
    const response = await fetch("/api/admin/projects/reorder", {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        items: reordered.map((project) => ({
          id: project.id,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save project order.");
    }

    setProjects(data.projects || reordered);
  }

  /* =======================================================
     PROJECT DRAG
  ======================================================= */

  async function handleProjectDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = Number(active.id);
    const overId = Number(over.id);

    const oldIndex = projects.findIndex((project) => project.id === activeId);

    const newIndex = projects.findIndex((project) => project.id === overId);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const previousProjects = projects;

    const reordered = arrayMove(projects, oldIndex, newIndex).map(
      (project, index) => ({
        ...project,
        sortOrder: index + 1,
      }),
    );

    /*
     * Update screen instantly.
     */
    setProjects(reordered);

    try {
      setReordering(true);
      setError("");
      setMessage("");

      await saveProjectOrder(reordered);

      setMessage("Project order updated.");
    } catch (err) {
      /*
       * Restore previous order if database save fails.
       */
      setProjects(previousProjects);

      setError(
        err instanceof Error ? err.message : "Unable to reorder projects.",
      );
    } finally {
      setReordering(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* =================================================
            BACK
        ================================================= */}

        <a
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </a>

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
              Project Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {editingId ? "Edit Project" : "Projects"}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Create, update and manage projects, technologies, screenshots and
              albums. New projects are automatically added to the end. Drag
              existing projects to change their display order.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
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

              <p className="mt-1 text-2xl font-semibold">{projects.length}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_0.75fr]">
          {/* =================================================
              PROJECT FORM
          ================================================= */}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* PROJECT INFORMATION */}

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {editingId ? "Update Project" : "Project Information"}
                  </h2>

                  {editingId ? (
                    <p className="mt-1 text-sm text-cyan-200/50">
                      Editing project ID {editingId}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-white/30">
                      New projects receive their display order automatically.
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
                  placeholder="Next.js, PostgreSQL, Prisma"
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

                {/* NO MANUAL SORT ORDER */}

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

            {/* =================================================
                PROJECT ALBUM
            ================================================= */}

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Project Album</h2>

                  <p className="mt-1 text-sm text-white/35">
                    Add screenshots and drag them using the handle to change
                    their slider order.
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

              {isClient ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleSlideDragEnd}
                >
                  <SortableContext
                    items={form.slides.map((slide) => slide.localId)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="mt-7 space-y-5">
                      {form.slides.map((slide, index) => (
                        <SortableSlideCard
                          key={slide.localId}
                          slide={slide}
                          index={index}
                          total={form.slides.length}
                          uploading={uploadingSlide === slide.localId}
                          onUpdate={(field, value) =>
                            updateSlide(slide.localId, field, value)
                          }
                          onRemove={() => removeSlide(slide.localId)}
                          onUpload={(file) =>
                            uploadSlideImage(slide.localId, file)
                          }
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="mt-7 space-y-5">
                  {form.slides.map((slide, index) => (
                    <StaticSlideCard
                      key={slide.localId}
                      slide={slide}
                      index={index}
                      total={form.slides.length}
                      uploading={uploadingSlide === slide.localId}
                      onUpdate={(field, value) =>
                        updateSlide(slide.localId, field, value)
                      }
                      onRemove={() => removeSlide(slide.localId)}
                      onUpload={(file) => uploadSlideImage(slide.localId, file)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* =================================================
                STATUS
            ================================================= */}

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

            {/* SAVE */}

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

          {/* =================================================
              EXISTING PROJECTS
          ================================================= */}

          <section className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6 xl:sticky xl:top-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Existing Projects</h2>

                <p className="mt-2 text-sm leading-6 text-white/35">
                  Drag projects using the handle to change the order shown on
                  your portfolio.
                </p>
              </div>

              {reordering && (
                <div className="flex shrink-0 items-center gap-2 text-xs text-cyan-200/60">
                  <LoaderCircle size={15} className="animate-spin" />
                  Saving...
                </div>
              )}
            </div>

            <div className="mt-6">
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
              ) : isClient ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleProjectDragEnd}
                >
                  <SortableContext
                    items={projectIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-4">
                      {projects.map((project) => (
                        <SortableProjectCard
                          key={project.id}
                          project={project}
                          editing={editingId === project.id}
                          deleting={deletingId === project.id}
                          onEdit={() => startEditing(project)}
                          onDelete={() => deleteProject(project)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="space-y-4">
                  {projects.map((project) => (
                    <StaticProjectCard
                      key={project.id}
                      project={project}
                      editing={editingId === project.id}
                      deleting={deletingId === project.id}
                      onEdit={() => startEditing(project)}
                      onDelete={() => deleteProject(project)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/* =========================================================
   STATIC PROJECT CARD
   Used during server render / initial hydration so dnd-kit
   does not generate different accessibility IDs.
========================================================= */

function StaticProjectCard({
  project,
  editing,
  deleting,
  onEdit,
  onDelete,
}: {
  project: ExistingProject;
  editing: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        editing
          ? "border-cyan-300/25 bg-cyan-300/[0.04]"
          : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/20"
          aria-hidden="true"
        >
          <GripVertical size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-white/25">
                  #{project.sortOrder}
                </span>

                {project.featured && (
                  <span className="rounded-full bg-cyan-300/[0.08] px-2.5 py-1 text-[11px] text-cyan-200/60">
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-3 font-medium">{project.title}</p>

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

          <p className="mt-4 text-xs text-cyan-200/50">{project.status}</p>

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
            <p className="text-xs text-white/25">
              {project.slides.length}{" "}
              {project.slides.length === 1 ? "slide" : "slides"}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                aria-label={`Edit ${project.title}`}
              >
                <Edit3 size={16} />
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={onDelete}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                aria-label={`Delete ${project.title}`}
              >
                {deleting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SORTABLE PROJECT CARD
========================================================= */

function SortableProjectCard({
  project,
  editing,
  deleting,
  onEdit,
  onDelete,
}: {
  project: ExistingProject;
  editing: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: project.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border p-5 transition ${
        isDragging
          ? "z-50 border-cyan-300/30 bg-[#10213A] shadow-2xl shadow-black/40"
          : editing
            ? "border-cyan-300/25 bg-cyan-300/[0.04]"
            : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* DRAG HANDLE */}

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex h-10 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-cyan-300/20 hover:text-cyan-200 active:cursor-grabbing"
          aria-label={`Reorder ${project.title}`}
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-white/25">
                  #{project.sortOrder}
                </span>

                {project.featured && (
                  <span className="rounded-full bg-cyan-300/[0.08] px-2.5 py-1 text-[11px] text-cyan-200/60">
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-3 font-medium">{project.title}</p>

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

          <p className="mt-4 text-xs text-cyan-200/50">{project.status}</p>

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
            <p className="text-xs text-white/25">
              {project.slides.length}{" "}
              {project.slides.length === 1 ? "slide" : "slides"}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                aria-label={`Edit ${project.title}`}
              >
                <Edit3 size={16} />
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={onDelete}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                aria-label={`Delete ${project.title}`}
              >
                {deleting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   STATIC SLIDE CARD
========================================================= */

function StaticSlideCard({
  slide,
  index,
  total,
  uploading,
  onUpdate,
  onRemove,
  onUpload,
}: {
  slide: SlideForm;
  index: number;
  total: number;
  uploading: boolean;
  onUpdate: (
    field: "title" | "description" | "imageUrl",
    value: string,
  ) => void;
  onRemove: () => void;
  onUpload: (file: File) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/20"
            aria-hidden="true"
          >
            <GripVertical size={17} />
          </div>

          <div>
            <p className="text-sm font-medium">Slide {index + 1}</p>
            <p className="mt-1 text-xs text-white/25">
              Slider position {index + 1}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={total === 1}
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
          onChange={(value) => onUpdate("title", value)}
          placeholder="Admin & Reporter Roles"
        />

        <TextArea
          label="Slide Description"
          value={slide.description}
          onChange={(value) => onUpdate("description", value)}
          rows={3}
        />

        <div>
          <label className="mb-2 block text-sm text-white/50">
            Slide Image
          </label>

          {slide.imageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
              <div className="relative flex min-h-[280px] w-full items-center justify-center overflow-hidden bg-[#0A1626] sm:min-h-[360px] lg:min-h-[420px]">
                <Image
                  src={slide.imageUrl}
                  alt={slide.title || `Project slide ${index + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 700px"
                  className="object-contain p-3"
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="truncate text-xs text-white/35">
                  {slide.imageUrl}
                </p>

                <button
                  type="button"
                  onClick={() => onUpdate("imageUrl", "")}
                  className="shrink-0 rounded-xl border border-red-400/15 bg-red-400/[0.05] px-3 py-2 text-xs text-red-200 transition hover:bg-red-400/[0.1]"
                >
                  Remove Image
                </button>
              </div>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.025]">
              {uploading ? (
                <>
                  <LoaderCircle
                    size={27}
                    className="animate-spin text-cyan-200"
                  />
                  <p className="mt-4 text-sm text-white/55">
                    Uploading image...
                  </p>
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-cyan-200">
                    <ImagePlus size={21} />
                  </div>
                  <p className="mt-4 text-sm font-medium text-white/70">
                    Choose Project Screenshot
                  </p>
                  <p className="mt-2 text-xs text-white/30">
                    JPG, PNG or WEBP • Maximum 5 MB
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/50">
                    <Upload size={14} />
                    Browse Image
                  </div>
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    onUpload(file);
                  }
                  event.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SORTABLE SLIDE CARD
========================================================= */

function SortableSlideCard({
  slide,
  index,
  total,
  uploading,
  onUpdate,
  onRemove,
  onUpload,
}: {
  slide: SlideForm;
  index: number;
  total: number;
  uploading: boolean;

  onUpdate: (
    field: "title" | "description" | "imageUrl",
    value: string,
  ) => void;

  onRemove: () => void;

  onUpload: (file: File) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: slide.localId,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border p-5 transition ${
        isDragging
          ? "z-50 border-cyan-300/30 bg-[#10213A] shadow-2xl shadow-black/40"
          : "border-white/[0.07] bg-white/[0.02]"
      }`}
    >
      {/* HEADER */}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="flex h-9 w-9 cursor-grab touch-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-cyan-300/20 hover:text-cyan-200 active:cursor-grabbing"
            aria-label={`Reorder slide ${index + 1}`}
            title="Drag slide"
          >
            <GripVertical size={17} />
          </button>

          <div>
            <p className="text-sm font-medium">Slide {index + 1}</p>

            <p className="mt-1 text-xs text-white/25">
              Slider position {index + 1}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={total === 1}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white/30 transition hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-20"
          aria-label={`Remove slide ${index + 1}`}
        >
          <Trash2 size={17} />
        </button>
      </div>

      {/* CONTENT */}

      <div className="mt-5 grid gap-4">
        <Field
          label="Slide Title"
          value={slide.title}
          onChange={(value) => onUpdate("title", value)}
          placeholder="Admin & Reporter Roles"
        />

        <TextArea
          label="Slide Description"
          value={slide.description}
          onChange={(value) => onUpdate("description", value)}
          rows={3}
        />

        {/* IMAGE */}

        <div>
          <label className="mb-2 block text-sm text-white/50">
            Slide Image
          </label>

          {slide.imageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
              <div className="relative aspect-[16/9]">
                <Image
                  src={slide.imageUrl}
                  alt={slide.title || `Project slide ${index + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 700px"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="truncate text-xs text-white/35">
                  {slide.imageUrl}
                </p>

                <button
                  type="button"
                  onClick={() => onUpdate("imageUrl", "")}
                  className="shrink-0 rounded-xl border border-red-400/15 bg-red-400/[0.05] px-3 py-2 text-xs text-red-200 transition hover:bg-red-400/[0.1]"
                >
                  Remove Image
                </button>
              </div>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.025]">
              {uploading ? (
                <>
                  <LoaderCircle
                    size={27}
                    className="animate-spin text-cyan-200"
                  />

                  <p className="mt-4 text-sm text-white/55">
                    Uploading image...
                  </p>
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-cyan-200">
                    <ImagePlus size={21} />
                  </div>

                  <p className="mt-4 text-sm font-medium text-white/70">
                    Choose Project Screenshot
                  </p>

                  <p className="mt-2 text-xs text-white/30">
                    JPG, PNG or WEBP • Maximum 5 MB
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/50">
                    <Upload size={14} />
                    Browse Image
                  </div>
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    onUpload(file);
                  }

                  event.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/50">{label}</label>

      <input
        type="text"
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />
    </div>
  );
}

/* =========================================================
   TEXT AREA
========================================================= */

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

/* =========================================================
   TOGGLE
========================================================= */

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
