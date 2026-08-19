"use client";

import { FormEvent, useEffect, useState } from "react";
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
  sortOrder: number;
  highlights: string[];
};

const emptyForm: ExperienceForm = {
  period: "",
  role: "",
  company: "",
  description: "",
  sortOrder: 0,
  highlights: [""],
};

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [form, setForm] = useState<ExperienceForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadExperiences();
  }, []);

  async function loadExperiences() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/experience", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load experience.");
      }

      setExperiences(data.experiences || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load experience.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof ExperienceForm>(
    field: K,
    value: ExperienceForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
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
      sortOrder: experience.sortOrder,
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
      sortOrder: 0,
      highlights: [""],
    });
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const highlights = form.highlights
        .map((item) => item.trim())
        .filter(Boolean);

      const response = await fetch(
        editingId
          ? `/api/admin/experience/${editingId}`
          : "/api/admin/experience",
        {
          method: editingId ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            period: form.period,
            role: form.role,
            company: form.company,
            description: form.description,
            sortOrder: form.sortOrder,
            highlights,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save experience.");
      }

      setMessage(
        editingId
          ? "Experience updated successfully."
          : "Experience created successfully.",
      );

      setEditingId(null);

      setForm({
        period: "",
        role: "",
        company: "",
        description: "",
        sortOrder: 0,
        highlights: [""],
      });

      await loadExperiences();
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

      await loadExperiences();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete experience.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <a
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </a>

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
              Experience Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Experience
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Manage your professional journey, responsibilities and key
              highlights from the admin dashboard.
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
          {/* FORM */}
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
                  Add one professional experience at a time.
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

              <Field
                label="Sort Order"
                type="number"
                value={String(form.sortOrder)}
                onChange={(value) =>
                  updateField("sortOrder", Number(value) || 0)
                }
              />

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

          {/* EXISTING */}
          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <h2 className="text-xl font-semibold">Existing Experience</h2>

            <p className="mt-2 text-sm text-white/35">
              Entries currently stored in PostgreSQL.
            </p>

            <div className="mt-6 space-y-4">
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
                experiences.map((experience) => (
                  <div
                    key={experience.id}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-cyan-200/50">
                          {experience.period || "No period"}
                        </p>

                        <h3 className="mt-2 font-medium">{experience.role}</h3>

                        <p className="mt-1 text-sm text-white/35">
                          {experience.company}
                        </p>
                      </div>

                      <span className="text-xs text-white/25">
                        #{experience.sortOrder}
                      </span>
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
                            {highlight.text}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
                      <button
                        type="button"
                        onClick={() => startEditing(experience)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                      >
                        <Edit3 size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === experience.id}
                        onClick={() => deleteExperience(experience)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                      >
                        {deletingId === experience.id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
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
