"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  LoaderCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";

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
  sortOrder: number;
};

const emptyForm: SocialForm = {
  platform: "",
  url: "",
  label: "",
  isVisible: true,
  sortOrder: 0,
};

export default function AdminSocialLinksPage() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [form, setForm] = useState<SocialForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadLinks();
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

  function updateField<K extends keyof SocialForm>(
    field: K,
    value: SocialForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startEditing(link: SocialLink) {
    setEditingId(link.id);

    setForm({
      platform: link.platform,
      url: link.url,
      label: link.label || "",
      isVisible: link.isVisible,
      sortOrder: link.sortOrder,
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
    setForm(emptyForm);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        platform: form.platform,
        url: form.url,
        label: form.label,
        isVisible: form.isVisible,
        sortOrder: form.sortOrder,
      };

      const response = await fetch(
        editingId
          ? `/api/admin/social-links/${editingId}`
          : "/api/admin/social-links",
        {
          method: editingId ? "PUT" : "POST",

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
        editingId
          ? "Social link updated successfully."
          : "Social link created successfully.",
      );

      setEditingId(null);
      setForm(emptyForm);

      await loadLinks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save social link.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteLink(link: SocialLink) {
    const confirmed = window.confirm(`Delete ${link.platform}?`);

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

      setMessage(`${link.platform} deleted successfully.`);

      await loadLinks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete social link.",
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
              Social Management
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Social Links
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
              Manage LinkedIn, GitHub, Facebook, Instagram and other profiles
              from one place.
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
                  Add one profile at a time.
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
                label="Platform"
                value={form.platform}
                required
                onChange={(value) => updateField("platform", value)}
                placeholder="LinkedIn"
              />

              <Field
                label="Profile URL"
                value={form.url}
                required
                onChange={(value) => updateField("url", value)}
                placeholder="https://linkedin.com/in/..."
              />

              <Field
                label="Label"
                value={form.label}
                onChange={(value) => updateField("label", value)}
                placeholder="Professional Profile"
              />

              <Field
                label="Sort Order"
                type="number"
                value={String(form.sortOrder)}
                onChange={(value) =>
                  updateField("sortOrder", Number(value) || 0)
                }
              />

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-4">
                <div>
                  <p className="text-sm font-medium">Visible on portfolio</p>

                  <p className="mt-1 text-xs text-white/30">
                    Turn this off to hide the profile.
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
                <Plus size={18} />
              )}

              {saving ? "Saving..." : editingId ? "Update Link" : "Add Link"}
            </button>
          </form>

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
            <h2 className="text-xl font-semibold">Existing Links</h2>

            <p className="mt-2 text-sm text-white/35">
              These profiles are stored in PostgreSQL.
            </p>

            <div className="mt-6 space-y-4">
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
                links.map((link) => (
                  <div
                    key={link.id}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="font-medium">{link.platform}</p>

                          {link.isVisible ? (
                            <Eye size={14} className="text-emerald-300" />
                          ) : (
                            <EyeOff size={14} className="text-white/25" />
                          )}
                        </div>

                        {link.label && (
                          <p className="mt-1 text-xs text-white/35">
                            {link.label}
                          </p>
                        )}
                      </div>

                      <span className="text-xs text-white/25">
                        #{link.sortOrder}
                      </span>
                    </div>

                    <p className="mt-4 break-all text-sm leading-6 text-white/35">
                      {link.url}
                    </p>

                    <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-4">
                      <button
                        type="button"
                        onClick={() => startEditing(link)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/45 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.05] hover:text-cyan-200"
                        aria-label={`Edit ${link.platform}`}
                      >
                        <Edit3 size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === link.id}
                        onClick={() => deleteLink(link)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.025] text-white/35 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-40"
                        aria-label={`Delete ${link.platform}`}
                      >
                        {deletingId === link.id ? (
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
