"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  LoaderCircle,
  Plus,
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

type SocialLink = {
  id: number;
  platform: string;
  url: string;
  label: string | null;
  isVisible: boolean;
  sortOrder: number;
};

type SocialForm = {
  platform: string;
  url: string;
  label: string;
  isVisible: boolean;
};

/* =========================================================
   EMPTY FORM
========================================================= */

function createEmptyForm(): SocialForm {
  return {
    platform: "",
    url: "",
    label: "",
    isVisible: true,
  };
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function AdminSocialLinksPage() {
  const [links, setLinks] = useState<SocialLink[]>([]);

  const [form, setForm] = useState<SocialForm>(() => createEmptyForm());

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [reordering, setReordering] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  /* =======================================================
     DRAG SENSOR
  ======================================================= */

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const linkIds = useMemo(() => links.map((link) => link.id), [links]);

  /* =======================================================
     LOAD SOCIAL LINKS
  ======================================================= */

  useEffect(() => {
    void loadLinks();
  }, []);

  async function loadLinks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/social-links", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load social links.");
      }

      setLinks(data.socialLinks || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load social links.",
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     UPDATE FORM
  ======================================================= */

  function updateField<K extends keyof SocialForm>(
    field: K,
    value: SocialForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  /* =======================================================
     START EDITING
  ======================================================= */

  function startEditing(link: SocialLink) {
    setEditingId(link.id);

    setForm({
      platform: link.platform,
      url: link.url,
      label: link.label || "",
      isVisible: link.isVisible,
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* =======================================================
     RESET FORM
  ======================================================= */

  function resetForm() {
    setEditingId(null);

    setForm(createEmptyForm());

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
      const payload = {
        platform: form.platform.trim(),
        url: form.url.trim(),
        label: form.label.trim(),
        isVisible: form.isVisible,

        /*
         * NO sortOrder.
         *
         * New links receive their order automatically
         * from the backend.
         */
      };

      const editing = editingId !== null;

      const response = await fetch(
        editing
          ? `/api/admin/social-links/${editingId}`
          : "/api/admin/social-links",
        {
          method: editing ? "PUT" : "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save social link.");
      }

      setMessage(
        editing
          ? "Social link updated successfully."
          : "Social link created successfully.",
      );

      setEditingId(null);

      setForm(createEmptyForm());

      await loadLinks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save social link.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* =======================================================
     DELETE
  ======================================================= */

  async function deleteLink(link: SocialLink) {
    const confirmed = window.confirm(`Delete "${link.platform}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(link.id);

      setMessage("");
      setError("");

      const response = await fetch(`/api/admin/social-links/${link.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete social link.");
      }

      if (editingId === link.id) {
        resetForm();
      }

      setMessage(`"${link.platform}" deleted successfully.`);

      await loadLinks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete social link.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  /* =======================================================
     SAVE DRAG ORDER
  ======================================================= */

  async function saveLinkOrder(reordered: SocialLink[]) {
    const response = await fetch("/api/admin/social-links/reorder", {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        items: reordered.map((link) => ({
          id: link.id,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save social link order.");
    }

    setLinks(data.socialLinks || reordered);
  }

  /* =======================================================
     HANDLE DRAG
  ======================================================= */

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = Number(active.id);
    const overId = Number(over.id);

    const oldIndex = links.findIndex((link) => link.id === activeId);

    const newIndex = links.findIndex((link) => link.id === overId);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const previousLinks = links;

    const reordered = arrayMove(links, oldIndex, newIndex).map(
      (link, index) => ({
        ...link,
        sortOrder: index + 1,
      }),
    );

    /*
     * Update the screen immediately.
     */
    setLinks(reordered);

    try {
      setReordering(true);
      setMessage("");
      setError("");

      await saveLinkOrder(reordered);

      setMessage("Social link order updated.");
    } catch (err) {
      /*
       * Restore previous order if saving fails.
       */
      setLinks(previousLinks);

      setError(
        err instanceof Error ? err.message : "Unable to reorder social links.",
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
              Social Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Social Links
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Manage LinkedIn, GitHub, Facebook, Instagram and other profiles.
              New links are automatically added to the end. Drag existing links
              to change their display order.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-3">
            <p className="text-xs uppercase tracking-[0.18em] text-white/30">
              Total Links
            </p>

            <p className="mt-1 text-2xl font-semibold">{links.length}</p>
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
                  {editingId ? "Edit Social Link" : "Add Social Link"}
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  {editingId
                    ? "Editing changes the profile information only. Its position stays unchanged."
                    : "New profiles are automatically added to the end."}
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
              {/* PLATFORM */}

              <Field
                label="Platform"
                value={form.platform}
                required
                onChange={(value) => updateField("platform", value)}
                placeholder="LinkedIn"
              />

              {/* PROFILE URL */}

              <Field
                label="Profile URL"
                value={form.url}
                required
                onChange={(value) => updateField("url", value)}
                placeholder="https://linkedin.com/in/..."
              />

              {/* LABEL */}

              <Field
                label="Label"
                value={form.label}
                onChange={(value) => updateField("label", value)}
                placeholder="Professional Profile"
              />

              {/* =================================================
                  NO SORT ORDER FIELD
              ================================================= */}

              {/* VISIBILITY */}

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    {form.isVisible ? (
                      <Eye size={16} className="text-emerald-300" />
                    ) : (
                      <EyeOff size={16} className="text-white/30" />
                    )}

                    <p className="text-sm font-medium">Visible on portfolio</p>
                  </div>

                  <p className="mt-2 text-xs text-white/30">
                    Turn this off to hide the profile without deleting it.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(event) =>
                    updateField("isVisible", event.target.checked)
                  }
                  className="h-4 w-4"
                />
              </label>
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
                <Plus size={18} />
              )}

              {saving ? "Saving..." : editingId ? "Update Link" : "Add Link"}
            </button>
          </form>

          {/* =================================================
              EXISTING LINKS
          ================================================= */}

          <section className="h-fit rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Existing Links</h2>

                <p className="mt-2 text-sm leading-6 text-white/35">
                  Drag profiles using the handle to change the order shown on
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
              {loading ? (
                <div className="flex items-center justify-center gap-3 py-12 text-sm text-white/35">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading social links...
                </div>
              ) : links.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center text-sm text-white/30">
                  No social links added yet.
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={linkIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-4">
                      {links.map((link) => (
                        <SortableSocialLinkCard
                          key={link.id}
                          link={link}
                          editing={editingId === link.id}
                          deleting={deletingId === link.id}
                          onEdit={() => startEditing(link)}
                          onDelete={() => deleteLink(link)}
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
   SORTABLE SOCIAL LINK CARD
========================================================= */

function SortableSocialLinkCard({
  link,
  editing,
  deleting,
  onEdit,
  onDelete,
}: {
  link: SocialLink;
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
    id: link.id,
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
          aria-label={`Reorder ${link.platform}`}
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>

        {/* CONTENT */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-medium">{link.platform}</p>

                {link.isVisible ? (
                  <div
                    className="flex items-center gap-1.5 rounded-full bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] text-emerald-200"
                    title="Visible on portfolio"
                  >
                    <Eye size={12} />
                    Visible
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/30"
                    title="Hidden from portfolio"
                  >
                    <EyeOff size={12} />
                    Hidden
                  </div>
                )}
              </div>

              {link.label && (
                <p className="mt-2 text-xs text-white/35">{link.label}</p>
              )}
            </div>

            <span className="shrink-0 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-white/25">
              #{link.sortOrder}
            </span>
          </div>

          <p className="mt-4 break-all text-sm leading-6 text-white/35">
            {link.url}
          </p>

          {/* ACTIONS */}

          <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onEdit}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
              aria-label={`Edit ${link.platform}`}
            >
              <Edit3 size={16} />
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={onDelete}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
              aria-label={`Delete ${link.platform}`}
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
