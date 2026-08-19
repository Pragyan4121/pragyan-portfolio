"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, Save } from "lucide-react";

type ContactForm = {
  eyebrow: string;
  heading: string;
  description: string;
  email: string;
  phone: string;
  location: string;
  availabilityText: string;
  ctaText: string;
};

type ContactApiData = {
  eyebrow?: string | null;
  heading?: string | null;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  availabilityText?: string | null;
  ctaText?: string | null;
};

type ContactApiResponse = {
  contact?: ContactApiData | null;
  message?: string;
};

const defaultForm: ContactForm = {
  eyebrow: "Contact",
  heading: "Let's build something meaningful.",
  description:
    "Have a project, collaboration, opportunity or idea in mind? Feel free to reach out. I’m always open to conversations around digital products, technology, communication and creative work.",
  email: "thapaliyap99@gmail.com",
  phone: "",
  location: "Bharatpur, Chitwan, Nepal",
  availabilityText: "Open to selected opportunities and collaborations",
  ctaText: "Send me an email",
};

export default function AdminContactPage() {
  const [form, setForm] = useState<ContactForm>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchContact() {
      try {
        const response = await fetch("/api/admin/contact", {
          cache: "no-store",
        });

        const data = (await response.json()) as ContactApiResponse;

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load contact information.",
          );
        }

        if (!cancelled && data.contact) {
          const contact = data.contact;

          setForm({
            eyebrow: contact.eyebrow || defaultForm.eyebrow,

            heading: contact.heading || defaultForm.heading,

            description: contact.description || "",

            email: contact.email || "",

            phone: contact.phone || "",

            location: contact.location || "",

            availabilityText: contact.availabilityText || "",

            ctaText: contact.ctaText || defaultForm.ctaText,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load contact information.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchContact();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateField<K extends keyof ContactForm>(
    field: K,
    value: ContactForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/admin/contact", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(form),
      });

      const data = (await response.json()) as ContactApiResponse;

      if (!response.ok) {
        throw new Error(data.message || "Unable to save contact information.");
      }

      if (data.contact) {
        const contact = data.contact;

        setForm({
          eyebrow: contact.eyebrow || defaultForm.eyebrow,

          heading: contact.heading || defaultForm.heading,

          description: contact.description || "",

          email: contact.email || "",

          phone: contact.phone || "",

          location: contact.location || "",

          availabilityText: contact.availabilityText || "",

          ctaText: contact.ctaText || defaultForm.ctaText,
        });
      }

      setMessage("Contact information saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save contact information.",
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
          Loading contact information...
        </div>
      </main>
    );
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

        <div className="mt-7">
          <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
            Contact Management
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Contact Section
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
            Manage the contact heading, message, email, phone, location,
            availability and call-to-action text shown on your public portfolio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Section Content</h2>

            <div className="mt-6 grid gap-5">
              <Field
                label="Eyebrow"
                value={form.eyebrow}
                onChange={(value) => updateField("eyebrow", value)}
                placeholder="Contact"
              />

              <Field
                label="Main Heading"
                value={form.heading}
                onChange={(value) => updateField("heading", value)}
                placeholder="Let's build something meaningful."
              />

              <TextArea
                label="Description"
                value={form.description}
                onChange={(value) => updateField("description", value)}
                rows={5}
              />
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Contact Information</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field
                label="Email"
                value={form.email}
                onChange={(value) => updateField("email", value)}
                placeholder="you@example.com"
              />

              <Field
                label="Phone"
                value={form.phone}
                onChange={(value) => updateField("phone", value)}
                placeholder="+977 ..."
              />

              <Field
                label="Location"
                value={form.location}
                onChange={(value) => updateField("location", value)}
                placeholder="Bharatpur, Chitwan, Nepal"
              />

              <Field
                label="Availability"
                value={form.availabilityText}
                onChange={(value) => updateField("availabilityText", value)}
                placeholder="Open to selected opportunities"
              />
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Call to Action</h2>

            <div className="mt-6">
              <Field
                label="Button Text"
                value={form.ctaText}
                onChange={(value) => updateField("ctaText", value)}
                placeholder="Send me an email"
              />
            </div>
          </section>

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
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 font-semibold text-[#07111F] transition hover:scale-[1.005] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving Contact..." : "Save Contact Section"}
          </button>
        </form>
      </div>
    </main>
  );
}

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
