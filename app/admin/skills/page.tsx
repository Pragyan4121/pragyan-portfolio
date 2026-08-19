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

type Skill = {
  id: number;
  name: string;
  sortOrder: number;
};

type SkillGroup = {
  id: number;
  title: string;
  sortOrder: number;
  skills: Skill[];
};

type SkillForm = {
  title: string;
  sortOrder: number;
  skills: string[];
};

const emptyForm: SkillForm = {
  title: "",
  sortOrder: 0,
  skills: [""],
};

export default function AdminSkillsPage() {
  const [groups, setGroups] = useState<SkillGroup[]>([]);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadGroups();
  }, []);

  async function loadGroups() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/skills", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load skills.");
      }

      setGroups(data.groups || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load skills.");
    } finally {
      setLoading(false);
    }
  }

  function updateSkill(index: number, value: string) {
    setForm((current) => ({
      ...current,
      skills: current.skills.map((skill, currentIndex) =>
        currentIndex === index ? value : skill,
      ),
    }));
  }

  function addSkill() {
    setForm((current) => ({
      ...current,
      skills: [...current.skills, ""],
    }));
  }

  function removeSkill(index: number) {
    setForm((current) => ({
      ...current,
      skills:
        current.skills.length === 1
          ? current.skills
          : current.skills.filter((_, currentIndex) => currentIndex !== index),
    }));
  }

  function startEditing(group: SkillGroup) {
    setEditingId(group.id);

    setForm({
      title: group.title,
      sortOrder: group.sortOrder,
      skills:
        group.skills.length > 0
          ? group.skills.map((skill) => skill.name)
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
      title: "",
      sortOrder: 0,
      skills: [""],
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
      const skills = form.skills.map((skill) => skill.trim()).filter(Boolean);

      const response = await fetch(
        editingId ? `/api/admin/skills/${editingId}` : "/api/admin/skills",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: form.title,
            sortOrder: form.sortOrder,
            skills,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save skill group.");
      }

      setMessage(
        editingId
          ? "Skill group updated successfully."
          : "Skill group created successfully.",
      );

      setEditingId(null);

      setForm({
        title: "",
        sortOrder: 0,
        skills: [""],
      });

      await loadGroups();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save skill group.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteGroup(group: SkillGroup) {
    const confirmed = window.confirm(
      `Delete "${group.title}" and all its skills?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(group.id);
      setError("");
      setMessage("");

      const response = await fetch(`/api/admin/skills/${group.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete skill group.");
      }

      if (editingId === group.id) {
        resetForm();
      }

      setMessage(`"${group.title}" deleted successfully.`);

      await loadGroups();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete skill group.",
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
              Skills Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Skills & Tools
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Create skill groups and manage the individual skills shown on your
              public portfolio.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-3">
            <p className="text-xs uppercase tracking-[0.18em] text-white/30">
              Skill Groups
            </p>

            <p className="mt-1 text-2xl font-semibold">{groups.length}</p>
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
                  {editingId ? "Edit Skill Group" : "Add Skill Group"}
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  Example: Frontend, Backend, Databases, AI Tools.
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
                label="Group Title"
                value={form.title}
                required
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    title: value,
                  }))
                }
                placeholder="Frontend"
              />

              <Field
                label="Sort Order"
                value={String(form.sortOrder)}
                type="number"
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    sortOrder: Number(value) || 0,
                  }))
                }
              />

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm text-white/50">Skills</label>

                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55 transition hover:bg-white/[0.07] hover:text-white"
                  >
                    <Plus size={14} />
                    Add Skill
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {form.skills.map((skill, index) => (
                    <div key={index} className="flex gap-3">
                      <input
                        type="text"
                        value={skill}
                        placeholder={`Skill ${index + 1}`}
                        onChange={(event) =>
                          updateSkill(index, event.target.value)
                        }
                        className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
                      />

                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        disabled={form.skills.length === 1}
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
                  ? "Update Skill Group"
                  : "Create Skill Group"}
            </button>
          </form>

          {/* EXISTING GROUPS */}
          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <h2 className="text-xl font-semibold">Existing Skill Groups</h2>

            <p className="mt-2 text-sm text-white/35">
              Manage all skill groups currently stored in PostgreSQL.
            </p>

            <div className="mt-6 space-y-4">
              {loading ? (
                <div className="flex items-center justify-center gap-3 py-12 text-sm text-white/35">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading skills...
                </div>
              ) : groups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center text-sm text-white/30">
                  No skill groups added yet.
                </div>
              ) : (
                groups.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium">{group.title}</p>

                        <p className="mt-1 text-xs text-white/30">
                          Sort order #{group.sortOrder}
                        </p>
                      </div>

                      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/35">
                        {group.skills.length}{" "}
                        {group.skills.length === 1 ? "skill" : "skills"}
                      </span>
                    </div>

                    {group.skills.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {group.skills.map((skill) => (
                          <span
                            key={skill.id}
                            className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs text-white/40"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
                      <button
                        type="button"
                        onClick={() => startEditing(group)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                        aria-label={`Edit ${group.title}`}
                      >
                        <Edit3 size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === group.id}
                        onClick={() => deleteGroup(group)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                        aria-label={`Delete ${group.title}`}
                      >
                        {deletingId === group.id ? (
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
