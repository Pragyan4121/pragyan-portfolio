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

/* =========================================================
   TYPES
========================================================= */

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

type FormSkill = {
  localId: string;
  name: string;
};

type SkillForm = {
  title: string;
  skills: FormSkill[];
};

/* =========================================================
   HELPERS
========================================================= */

function createInitialSkill(): FormSkill {
  return {
    localId: "initial-skill",
    name: "",
  };
}

function createNewSkill(): FormSkill {
  return {
    localId: crypto.randomUUID(),
    name: "",
  };
}

function createEmptyForm(): SkillForm {
  return {
    title: "",
    skills: [createInitialSkill()],
  };
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function AdminSkillsPage() {
  const [groups, setGroups] = useState<SkillGroup[]>([]);

  const [form, setForm] = useState<SkillForm>(() => createEmptyForm());

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [reordering, setReordering] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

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

  const groupIds = useMemo(() => groups.map((group) => group.id), [groups]);

  const formSkillIds = useMemo(
    () => form.skills.map((skill) => skill.localId),
    [form.skills],
  );

  /* =======================================================
     LOAD GROUPS
  ======================================================= */

  useEffect(() => {
    void loadGroups();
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

      setGroups(data.groups || data.skillGroups || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load skills.");
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     TITLE
  ======================================================= */

  function updateTitle(value: string) {
    setForm((current) => ({
      ...current,
      title: value,
    }));

    setMessage("");
    setError("");
  }

  /* =======================================================
     UPDATE SKILL
  ======================================================= */

  function updateSkill(localId: string, value: string) {
    setForm((current) => ({
      ...current,

      skills: current.skills.map((skill) =>
        skill.localId === localId
          ? {
              ...skill,
              name: value,
            }
          : skill,
      ),
    }));

    setMessage("");
    setError("");
  }

  /* =======================================================
     ADD SKILL
  ======================================================= */

  function addSkill() {
    setForm((current) => ({
      ...current,

      skills: [...current.skills, createNewSkill()],
    }));
  }

  /* =======================================================
     REMOVE SKILL
  ======================================================= */

  function removeSkill(localId: string) {
    setForm((current) => {
      if (current.skills.length === 1) {
        return current;
      }

      return {
        ...current,

        skills: current.skills.filter((skill) => skill.localId !== localId),
      };
    });
  }

  /* =======================================================
     DRAG SKILLS INSIDE FORM
  ======================================================= */

  function handleSkillDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setForm((current) => {
      const oldIndex = current.skills.findIndex(
        (skill) => skill.localId === active.id,
      );

      const newIndex = current.skills.findIndex(
        (skill) => skill.localId === over.id,
      );

      if (oldIndex === -1 || newIndex === -1) {
        return current;
      }

      return {
        ...current,

        skills: arrayMove(current.skills, oldIndex, newIndex),
      };
    });
  }

  /* =======================================================
     START EDIT
  ======================================================= */

  function startEditing(group: SkillGroup) {
    setEditingId(group.id);

    setForm({
      title: group.title,

      skills:
        group.skills.length > 0
          ? group.skills.map((skill) => ({
              localId: `skill-${skill.id}-${crypto.randomUUID()}`,

              name: skill.name,
            }))
          : [createNewSkill()],
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* =======================================================
     RESET
  ======================================================= */

  function resetForm() {
    setEditingId(null);

    setForm({
      title: "",
      skills: [createNewSkill()],
    });

    setMessage("");
    setError("");
  }

  /* =======================================================
     CREATE / UPDATE
  ======================================================= */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      /*
       * Skill array position determines
       * skill ordering:
       *
       * first  = 1
       * second = 2
       * third  = 3
       */
      const skills = form.skills
        .map((skill) => skill.name.trim())
        .filter(Boolean);

      const editing = editingId !== null;

      const response = await fetch(
        editing ? `/api/admin/skills/${editingId}` : "/api/admin/skills",
        {
          method: editing ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            title: form.title,

            /*
             * NO sortOrder.
             */

            skills,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save skill group.");
      }

      setMessage(
        editing
          ? "Skill group updated successfully."
          : "Skill group created successfully.",
      );

      setEditingId(null);

      setForm({
        title: "",
        skills: [createNewSkill()],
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

  /* =======================================================
     DELETE
  ======================================================= */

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

  /* =======================================================
     SAVE GROUP ORDER
  ======================================================= */

  async function saveGroupOrder(reordered: SkillGroup[]) {
    const response = await fetch("/api/admin/skills/reorder", {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        items: reordered.map((group) => ({
          id: group.id,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save skill group order.");
    }

    setGroups(data.skillGroups || data.groups || reordered);
  }

  /* =======================================================
     DRAG GROUPS
  ======================================================= */

  async function handleGroupDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = Number(active.id);

    const overId = Number(over.id);

    const oldIndex = groups.findIndex((group) => group.id === activeId);

    const newIndex = groups.findIndex((group) => group.id === overId);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const previousGroups = groups;

    const reordered = arrayMove(groups, oldIndex, newIndex).map(
      (group, index) => ({
        ...group,

        sortOrder: index + 1,
      }),
    );

    /*
     * Instant screen update.
     */
    setGroups(reordered);

    try {
      setReordering(true);

      setMessage("");
      setError("");

      await saveGroupOrder(reordered);

      setMessage("Skill group order updated.");
    } catch (err) {
      /*
       * Restore old order
       * if database save fails.
       */
      setGroups(previousGroups);

      setError(
        err instanceof Error ? err.message : "Unable to reorder skill groups.",
      );
    } finally {
      setReordering(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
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
              Skills Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Skills &amp; Tools
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Create skill groups and manage individual skills. New groups are
              automatically added to the end. Drag groups or individual skills
              to change their display order.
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
                  {editingId ? "Edit Skill Group" : "Add Skill Group"}
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  {editingId
                    ? "Editing changes content only. Group position stays unchanged."
                    : "New groups receive their order automatically."}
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
              {/* GROUP TITLE */}

              <Field
                label="Group Title"
                value={form.title}
                required
                onChange={updateTitle}
                placeholder="Frontend Development"
              />

              {/* NO SORT ORDER FIELD */}

              {/* =============================================
                  SKILLS
              ============================================= */}

              <div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <label className="text-sm text-white/50">Skills</label>

                    <p className="mt-1 text-xs text-white/25">
                      Drag skills to change their order inside this group.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55 transition hover:bg-white/[0.07] hover:text-white"
                  >
                    <Plus size={14} />
                    Add Skill
                  </button>
                </div>

                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleSkillDragEnd}
                >
                  <SortableContext
                    items={formSkillIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="mt-4 space-y-3">
                      {form.skills.map((skill, index) => (
                        <SortableFormSkill
                          key={skill.localId}
                          skill={skill}
                          index={index}
                          total={form.skills.length}
                          onChange={(value) =>
                            updateSkill(skill.localId, value)
                          }
                          onRemove={() => removeSkill(skill.localId)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            </div>

            {/* ERROR */}

            {error && (
              <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {/* SUCCESS */}

            {message && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-5 py-4 text-sm text-emerald-200">
                <CheckCircle2 size={18} />

                {message}
              </div>
            )}

            {/* SAVE */}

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

          {/* =================================================
              EXISTING GROUPS
          ================================================= */}

          <section className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Existing Skill Groups</h2>

                <p className="mt-2 text-sm leading-6 text-white/35">
                  Drag groups using the handle to change the order shown on your
                  public portfolio.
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
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleGroupDragEnd}
                >
                  <SortableContext
                    items={groupIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-4">
                      {groups.map((group) => (
                        <SortableSkillGroupCard
                          key={group.id}
                          group={group}
                          editing={editingId === group.id}
                          deleting={deletingId === group.id}
                          onEdit={() => startEditing(group)}
                          onDelete={() => deleteGroup(group)}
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
   SORTABLE FORM SKILL
========================================================= */

function SortableFormSkill({
  skill,
  index,
  total,
  onChange,
  onRemove,
}: {
  skill: FormSkill;
  index: number;
  total: number;
  onChange: (value: string) => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: skill.localId,
  });

  const style = {
    transform: CSS.Transform.toString(transform),

    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex gap-3 rounded-2xl transition ${
        isDragging ? "relative z-50 bg-[#10213A] shadow-xl shadow-black/30" : ""
      }`}
    >
      {/* DRAG HANDLE */}

      <button
        type="button"
        {...attributes}
        {...listeners}
        className="flex h-11 w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-cyan-300/20 hover:text-cyan-200 active:cursor-grabbing"
        aria-label={`Reorder skill ${index + 1}`}
        title="Drag skill"
      >
        <GripVertical size={17} />
      </button>

      {/* INPUT */}

      <input
        type="text"
        value={skill.name}
        placeholder={`Skill ${index + 1}`}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />

      {/* DELETE */}

      <button
        type="button"
        onClick={onRemove}
        disabled={total === 1}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-20"
        aria-label={`Remove skill ${index + 1}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

/* =========================================================
   SORTABLE SKILL GROUP CARD
========================================================= */

function SortableSkillGroupCard({
  group,
  editing,
  deleting,
  onEdit,
  onDelete,
}: {
  group: SkillGroup;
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
    id: group.id,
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
          ? "relative z-50 border-cyan-300/30 bg-[#10213A] shadow-2xl shadow-black/40"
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
          className="flex h-10 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/30 transition hover:border-cyan-300/20 hover:text-cyan-200 active:cursor-grabbing"
          aria-label={`Reorder ${group.title}`}
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>

        {/* CONTENT */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-white/25">
                  #{group.sortOrder}
                </span>
              </div>

              <p className="mt-3 font-medium">{group.title}</p>
            </div>

            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/35">
              {group.skills.length}{" "}
              {group.skills.length === 1 ? "skill" : "skills"}
            </span>
          </div>

          {/* SKILLS */}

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

          {/* ACTIONS */}

          <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onEdit}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
              aria-label={`Edit ${group.title}`}
            >
              <Edit3 size={16} />
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={onDelete}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
              aria-label={`Delete ${group.title}`}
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
