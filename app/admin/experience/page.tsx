"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  GripVertical,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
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

type Highlight = {
  id: number;
  text: string;
  sortOrder: number;
};

type Experience = {
  id: number;
  period: string | null;
  role: string;
  company: string;
  description: string | null;
  sortOrder: number;
  highlights: Highlight[];
};

type ExperienceForm = {
  period: string;
  role: string;
  company: string;
  description: string;
  highlights: string[];
};

const emptyForm: ExperienceForm = {
  period: "",
  role: "",
  company: "",
  description: "",
  highlights: [""],
};

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);

  const [form, setForm] = useState<ExperienceForm>(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [reordering, setReordering] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const experienceIds = useMemo(
    () => experiences.map((item) => item.id),
    [experiences],
  );

  useEffect(() => {
    let cancelled = false;

    async function fetchExperiences() {
      try {
        setLoading(true);

        const response = await fetch("/api/admin/experience", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load experience.");
        }

        if (!cancelled) {
          setExperiences(data.experiences || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load experience.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchExperiences();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateField<K extends keyof ExperienceForm>(
    field: K,
    value: ExperienceForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  function updateHighlight(index: number, value: string) {
    setForm((current) => ({
      ...current,

      highlights: current.highlights.map((item, currentIndex) =>
        currentIndex === index ? value : item,
      ),
    }));
  }

  function addHighlight() {
    setForm((current) => ({
      ...current,
      highlights: [...current.highlights, ""],
    }));
  }

  function removeHighlight(index: number) {
    setForm((current) => ({
      ...current,

      highlights:
        current.highlights.length === 1
          ? current.highlights
          : current.highlights.filter(
              (_, currentIndex) => currentIndex !== index,
            ),
    }));
  }

  function startEditing(experience: Experience) {
    setEditingId(experience.id);

    setForm({
      period: experience.period || "",

      role: experience.role,

      company: experience.company,

      description: experience.description || "",

      highlights:
        experience.highlights.length > 0
          ? experience.highlights.map((item) => item.text)
          : [""],
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function resetForm() {
    setEditingId(null);

    setForm({
      period: "",
      role: "",
      company: "",
      description: "",
      highlights: [""],
    });

    setMessage("");
    setError("");
  }

  async function reloadExperiences() {
    const response = await fetch("/api/admin/experience", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load experience.");
    }

    setExperiences(data.experiences || []);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const highlights = form.highlights
        .map((item) => item.trim())
        .filter(Boolean);

      const editing = editingId !== null;

      const response = await fetch(
        editing
          ? `/api/admin/experience/${editingId}`
          : "/api/admin/experience",
        {
          method: editing ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            period: form.period,
            role: form.role,
            company: form.company,
            description: form.description,
            highlights,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save experience.");
      }

      setMessage(
        editing
          ? "Experience updated successfully."
          : "Experience created successfully.",
      );

      setEditingId(null);

      setForm({
        period: "",
        role: "",
        company: "",
        description: "",
        highlights: [""],
      });

      await reloadExperiences();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save experience.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteExperience(experience: Experience) {
    const confirmed = window.confirm(
      `Delete "${experience.role}" at ${experience.company}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(experience.id);

      setMessage("");
      setError("");

      const response = await fetch(`/api/admin/experience/${experience.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete experience.");
      }

      if (editingId === experience.id) {
        resetForm();
      }

      setMessage("Experience deleted successfully.");

      await reloadExperiences();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete experience.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function saveNewOrder(reordered: Experience[]) {
    const response = await fetch("/api/admin/experience/reorder", {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        items: reordered.map((item) => ({
          id: item.id,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save new order.");
    }

    setExperiences(data.experiences || reordered);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = experiences.findIndex((item) => item.id === active.id);

    const newIndex = experiences.findIndex((item) => item.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const previousExperiences = experiences;

    const reordered = arrayMove(experiences, oldIndex, newIndex);

    /*
     * Update locally first for instant feedback.
     */
    setExperiences(
      reordered.map((item, index) => ({
        ...item,
        sortOrder: index + 1,
      })),
    );

    try {
      setReordering(true);
      setMessage("");
      setError("");

      await saveNewOrder(reordered);

      setMessage("Experience order updated.");
    } catch (err) {
      /*
       * Restore previous order if saving fails.
       */
      setExperiences(previousExperiences);

      setError(
        err instanceof Error ? err.message : "Unable to reorder experience.",
      );
    } finally {
      setReordering(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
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
              Experience Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Experience
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Create and edit your professional experience. New entries are
              placed automatically at the end. Drag existing cards to change
              their order.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-3">
            <p className="text-xs uppercase tracking-[0.18em] text-white/30">
              Total Entries
            </p>

            <p className="mt-1 text-2xl font-semibold">{experiences.length}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* =================================================
              FORM
          ================================================= */}

          <form
            onSubmit={handleSubmit}
            className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingId ? "Edit Experience" : "Add Experience"}
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  Sort order is handled automatically.
                </p>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/50 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <X size={14} />
                  Cancel
                </button>
              )}
            </div>

            <div className="mt-7 space-y-5">
              <Field
                label="Period"
                value={form.period}
                onChange={(value) => updateField("period", value)}
                placeholder="2024 — Present"
              />

              <Field
                label="Role"
                value={form.role}
                required
                onChange={(value) => updateField("role", value)}
                placeholder="Founder"
              />

              <Field
                label="Company / Organization"
                value={form.company}
                required
                onChange={(value) => updateField("company", value)}
                placeholder="Delight Digital Tech"
              />

              <TextArea
                label="Description"
                value={form.description}
                onChange={(value) => updateField("description", value)}
                rows={5}
              />

              {/* NO SORT ORDER FIELD */}

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm text-white/50">Highlights</label>

                  <button
                    type="button"
                    onClick={addHighlight}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55 transition hover:bg-white/[0.07] hover:text-white"
                  >
                    <Plus size={14} />
                    Add Highlight
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {form.highlights.map((highlight, index) => (
                    <div key={index} className="flex gap-3">
                      <input
                        type="text"
                        value={highlight}
                        placeholder={`Highlight ${index + 1}`}
                        onChange={(event) =>
                          updateHighlight(index, event.target.value)
                        }
                        className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
                      />

                      <button
                        type="button"
                        onClick={() => removeHighlight(index)}
                        disabled={form.highlights.length === 1}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-20"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {message && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-5 py-4 text-sm text-emerald-200">
                <CheckCircle2 size={18} />

                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 font-semibold text-[#07111F] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : editingId ? (
                <Edit3 size={18} />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Experience"
                  : "Create Experience"}
            </button>
          </form>

          {/* =================================================
              EXISTING EXPERIENCE
          ================================================= */}

          <section className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Existing Experience</h2>

                <p className="mt-2 text-sm leading-6 text-white/35">
                  Drag cards using the handle to change their display order.
                </p>
              </div>

              {reordering && (
                <div className="flex items-center gap-2 text-xs text-cyan-200/60">
                  <LoaderCircle size={15} className="animate-spin" />
                  Saving...
                </div>
              )}
            </div>

            <div className="mt-6">
              {loading ? (
                <div className="flex items-center justify-center gap-3 py-12 text-sm text-white/35">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading experience...
                </div>
              ) : experiences.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center text-sm text-white/30">
                  No experience entries yet.
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={experienceIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-4">
                      {experiences.map((experience) => (
                        <SortableExperienceCard
                          key={experience.id}
                          experience={experience}
                          editing={editingId === experience.id}
                          deleting={deletingId === experience.id}
                          onEdit={() => startEditing(experience)}
                          onDelete={() => deleteExperience(experience)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/* =========================================================
   SORTABLE EXPERIENCE CARD
========================================================= */

function SortableExperienceCard({
  experience,
  editing,
  deleting,
  onEdit,
  onDelete,
}: {
  experience: Experience;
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
    id: experience.id,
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
            : "border-white/[0.07] bg-white/[0.02]"
      }`}
    >
      <div className="flex items-start gap-4">
        {/* DRAG HANDLE */}

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-1 flex h-10 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-cyan-300/20 hover:text-cyan-200 active:cursor-grabbing"
          aria-label={`Reorder ${experience.role}`}
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>

        {/* CONTENT */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              {experience.period && (
                <p className="text-xs text-cyan-200/50">{experience.period}</p>
              )}

              <h3 className="mt-2 font-medium">{experience.role}</h3>

              <p className="mt-1 text-sm text-white/35">{experience.company}</p>
            </div>

            <div className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1 text-xs text-white/25">
              #{experience.sortOrder}
            </div>
          </div>

          {experience.description && (
            <p className="mt-4 text-sm leading-6 text-white/35">
              {experience.description}
            </p>
          )}

          {experience.highlights.length > 0 && (
            <div className="mt-4 space-y-2">
              {experience.highlights.map((highlight) => (
                <div
                  key={highlight.id}
                  className="flex items-start gap-3 text-sm text-white/35"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300/60" />

                  <span>{highlight.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* ACTIONS */}

          <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onEdit}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
              aria-label={`Edit ${experience.role}`}
            >
              <Edit3 size={16} />
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={onDelete}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
              aria-label={`Delete ${experience.role}`}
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
   TEXTAREA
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
        className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-sm leading-7 text-white outline-none transition focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />
    </div>
  );
}
