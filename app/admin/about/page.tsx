"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, Save } from "lucide-react";

type AboutForm = {
  eyebrow: string;
  heading: string;
  subheading: string;

  paragraph1: string;
  paragraph2: string;
  paragraph3: string;

  stat1Value: string;
  stat1Label: string;

  stat2Value: string;
  stat2Label: string;

  stat3Value: string;
  stat3Label: string;
};

type AboutApiData = {
  eyebrow?: string | null;
  heading?: string | null;
  subheading?: string | null;

  paragraph1?: string | null;
  paragraph2?: string | null;
  paragraph3?: string | null;

  stat1Value?: string | null;
  stat1Label?: string | null;

  stat2Value?: string | null;
  stat2Label?: string | null;

  stat3Value?: string | null;
  stat3Label?: string | null;
};

type AboutApiResponse = {
  about?: AboutApiData | null;
  message?: string;
};

const defaultForm: AboutForm = {
  eyebrow: "About Me",

  heading: "From communication to",

  subheading: "building digital products.",

  paragraph1:
    "I'm Pragyan Thapaliya, a Bachelor in Computer Applications graduate and founder of Delight Digital Tech. My professional journey began in public relations, where I worked with teams, clients and digital communication.",

  paragraph2:
    "Over time, I moved deeper into digital marketing, web development and product building. Today, I use modern development tools and AI-assisted workflows to transform ideas into practical digital experiences.",

  paragraph3:
    "I'm currently building projects such as Sajha Chautari, a role-based news publishing platform, and Dwaar Sewa, a home-services platform designed to help families connect with trusted local service providers.",

  stat1Value: "2024",
  stat1Label: "Founded Delight Digital Tech",

  stat2Value: "2+",
  stat2Label: "Active Product Builds",

  stat3Value: "2 yrs",
  stat3Label: "PR & Team Experience",
};

export default function AdminAboutPage() {
  const [form, setForm] = useState<AboutForm>(defaultForm);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  /*
   * Load About data.
   *
   * The fetch function is placed directly inside useEffect.
   * This avoids the ESLint:
   *
   * "Cannot access variable before it is declared"
   *
   * issue you were getting with loadAbout().
   */
  useEffect(() => {
    let cancelled = false;

    async function fetchAbout() {
      try {
        const response = await fetch("/api/admin/about", {
          cache: "no-store",
        });

        const data = (await response.json()) as AboutApiResponse;

        if (!response.ok) {
          throw new Error(data.message || "Unable to load About information.");
        }

        if (!cancelled && data.about) {
          const about = data.about;

          setForm({
            eyebrow: about.eyebrow || defaultForm.eyebrow,

            heading: about.heading || defaultForm.heading,

            subheading: about.subheading || defaultForm.subheading,

            paragraph1: about.paragraph1 || "",

            paragraph2: about.paragraph2 || "",

            paragraph3: about.paragraph3 || "",

            stat1Value: about.stat1Value || "",

            stat1Label: about.stat1Label || "",

            stat2Value: about.stat2Value || "",

            stat2Label: about.stat2Label || "",

            stat3Value: about.stat3Value || "",

            stat3Label: about.stat3Label || "",
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load About information.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAbout();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateField<K extends keyof AboutForm>(
    field: K,
    value: AboutForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (message) {
      setMessage("");
    }

    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/admin/about", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(form),
      });

      const data = (await response.json()) as AboutApiResponse;

      if (!response.ok) {
        throw new Error(data.message || "Unable to save About information.");
      }

      /*
       * Use the database response after saving.
       * This keeps the form synchronized with PostgreSQL.
       */
      if (data.about) {
        const about = data.about;

        setForm({
          eyebrow: about.eyebrow || defaultForm.eyebrow,

          heading: about.heading || defaultForm.heading,

          subheading: about.subheading || defaultForm.subheading,

          paragraph1: about.paragraph1 || "",

          paragraph2: about.paragraph2 || "",

          paragraph3: about.paragraph3 || "",

          stat1Value: about.stat1Value || "",

          stat1Label: about.stat1Label || "",

          stat2Value: about.stat2Value || "",

          stat2Label: about.stat2Label || "",

          stat3Value: about.stat3Value || "",

          stat3Label: about.stat3Label || "",
        });
      }

      setMessage("About information saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save About information.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111F] text-white">
        <div className="flex items-center gap-3 text-white/50">
          <LoaderCircle size={20} className="animate-spin" />

          <span>Loading About information...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111F] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        {/* Back */}

        <a
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </a>

        {/* Header */}

        <div className="mt-7">
          <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
            About Management
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            About Section
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
            Manage your About heading, biography and portfolio statistics
            without editing the source code.
          </p>
        </div>

        {/* Form */}

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          {/* Section Heading */}

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Section Heading</h2>

            <p className="mt-2 text-sm text-white/35">
              Control the title displayed at the beginning of your About
              section.
            </p>

            <div className="mt-6 grid gap-5">
              <Field
                label="Eyebrow"
                value={form.eyebrow}
                onChange={(value) => updateField("eyebrow", value)}
                placeholder="About Me"
              />

              <Field
                label="Main Heading"
                value={form.heading}
                onChange={(value) => updateField("heading", value)}
                placeholder="From communication to"
              />

              <Field
                label="Highlighted Heading"
                value={form.subheading}
                onChange={(value) => updateField("subheading", value)}
                placeholder="building digital products."
              />
            </div>
          </section>

          {/* Biography */}

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Biography</h2>

            <p className="mt-2 text-sm leading-6 text-white/35">
              Keep each paragraph focused on one part of your professional
              story.
            </p>

            <div className="mt-6 grid gap-5">
              <TextArea
                label="Paragraph 1"
                value={form.paragraph1}
                onChange={(value) => updateField("paragraph1", value)}
                rows={5}
              />

              <TextArea
                label="Paragraph 2"
                value={form.paragraph2}
                onChange={(value) => updateField("paragraph2", value)}
                rows={5}
              />

              <TextArea
                label="Paragraph 3"
                value={form.paragraph3}
                onChange={(value) => updateField("paragraph3", value)}
                rows={5}
              />
            </div>
          </section>

          {/* Statistics */}

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Statistics</h2>

            <p className="mt-2 text-sm leading-6 text-white/35">
              Manage the three information cards displayed with your About
              section.
            </p>

            <div className="mt-7 grid gap-5 lg:grid-cols-3">
              <StatEditor
                title="Statistic 1"
                value={form.stat1Value}
                label={form.stat1Label}
                valuePlaceholder="2024"
                labelPlaceholder="Founded Delight Digital Tech"
                onValueChange={(value) => updateField("stat1Value", value)}
                onLabelChange={(value) => updateField("stat1Label", value)}
              />

              <StatEditor
                title="Statistic 2"
                value={form.stat2Value}
                label={form.stat2Label}
                valuePlaceholder="2+"
                labelPlaceholder="Active Product Builds"
                onValueChange={(value) => updateField("stat2Value", value)}
                onLabelChange={(value) => updateField("stat2Label", value)}
              />

              <StatEditor
                title="Statistic 3"
                value={form.stat3Value}
                label={form.stat3Label}
                valuePlaceholder="2 yrs"
                labelPlaceholder="PR & Team Experience"
                onValueChange={(value) => updateField("stat3Value", value)}
                onLabelChange={(value) => updateField("stat3Label", value)}
              />
            </div>
          </section>

          {/* Error */}

          {error && (
            <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-200">
              {error}
            </div>
          )}

          {/* Success */}

          {message && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-5 py-4 text-sm text-emerald-200">
              <CheckCircle2 size={18} />

              <span>{message}</span>
            </div>
          )}

          {/* Save */}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 font-semibold text-[#07111F] transition hover:scale-[1.005] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving About..." : "Save About Section"}
          </button>
        </form>
      </div>
    </main>
  );
}

/* =========================================================
   INPUT
========================================================= */

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/50">{label}</label>

      <input
        type="text"
        value={value}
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
  rows = 5,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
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

/* =========================================================
   STAT EDITOR
========================================================= */

function StatEditor({
  title,
  value,
  label,
  valuePlaceholder,
  labelPlaceholder,
  onValueChange,
  onLabelChange,
}: {
  title: string;
  value: string;
  label: string;
  valuePlaceholder?: string;
  labelPlaceholder?: string;
  onValueChange: (value: string) => void;
  onLabelChange: (value: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-cyan-200/50">
        {title}
      </p>

      <div className="mt-4 space-y-4">
        <Field
          label="Value"
          value={value}
          onChange={onValueChange}
          placeholder={valuePlaceholder}
        />

        <Field
          label="Label"
          value={label}
          onChange={onLabelChange}
          placeholder={labelPlaceholder}
        />
      </div>
    </div>
  );
}
