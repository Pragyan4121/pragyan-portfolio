"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Save,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";

type ProfileForm = {
  fullName: string;
  professionalTitle: string;
  heroHeadline: string;
  shortBio: string;
  longBio: string;
  email: string;
  phone: string;
  location: string;
  profileImage: string;
  resumeUrl: string;
};

const emptyForm: ProfileForm = {
  fullName: "",
  professionalTitle: "",
  heroHeadline: "",
  shortBio: "",
  longBio: "",
  email: "",
  phone: "",
  location: "",
  profileImage: "",
  resumeUrl: "",
};

export default function ProfileAdminPage() {
  const [form, setForm] = useState<ProfileForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        if (data.profile) {
          setForm({
            fullName: data.profile.fullName || "",
            professionalTitle: data.profile.professionalTitle || "",
            heroHeadline: data.profile.heroHeadline || "",
            shortBio: data.profile.shortBio || "",
            longBio: data.profile.longBio || "",
            email: data.profile.email || "",
            phone: data.profile.phone || "",
            location: data.profile.location || "",
            profileImage: data.profile.profileImage || "",
            resumeUrl: data.profile.resumeUrl || "",
          });
        } else {
          setForm({
            ...emptyForm,

            fullName: "Pragyan Thapaliya",

            professionalTitle:
              "Founder • Digital Product Builder • AI-Assisted Web Developer",

            heroHeadline: "Turning vision into reality with code, AI & design.",

            shortBio:
              "Founder of Delight Digital Tech, building modern websites and AI-assisted digital products.",

            email: "thapaliyap99@gmail.com",

            location: "Bharatpur, Chitwan, Nepal",

            profileImage: "/pragyan.jpg",
          });
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  /* =========================================================
     PROFILE IMAGE UPLOAD
  ========================================================= */

  async function uploadProfileImage(file: File) {
    try {
      setUploadingImage(true);
      setMessage("");
      setError("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload/profile", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to upload profile image.");
      }

      if (!data.imageUrl) {
        throw new Error("Upload completed but no image URL was returned.");
      }

      setForm((current) => ({
        ...current,
        profileImage: data.imageUrl,
      }));

      setMessage("Photo uploaded. Click Save Profile to apply it.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload profile image.",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  function removeProfileImage() {
    setForm((current) => ({
      ...current,
      profileImage: "",
    }));

    setMessage(
      "Photo removed from the form. Click Save Profile to apply the change.",
    );

    setError("");
  }

  /* =========================================================
     RESUME UPLOAD
  ========================================================= */

  async function uploadResume(file: File) {
    try {
      setUploadingResume(true);
      setMessage("");
      setError("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload/resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to upload resume.");
      }

      if (!data.resumeUrl) {
        throw new Error("Upload completed but no resume URL was returned.");
      }

      setForm((current) => ({
        ...current,
        resumeUrl: data.resumeUrl,
      }));

      setMessage("Resume uploaded. Click Save Profile to apply it.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload resume.");
    } finally {
      setUploadingResume(false);
    }
  }

  function removeResume() {
    setForm((current) => ({
      ...current,
      resumeUrl: "",
    }));

    setMessage(
      "Resume removed from the form. Click Save Profile to apply the change.",
    );

    setError("");
  }

  /* =========================================================
     SAVE PROFILE
  ========================================================= */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save profile.");
      }

      setMessage("Profile saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111F] text-white">
        <div className="flex items-center gap-3 text-white/50">
          <LoaderCircle className="animate-spin" size={20} />
          Loading profile...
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
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035] text-cyan-200">
              <UserRound size={20} />
            </div>

            <p className="text-sm uppercase tracking-[0.22em] text-cyan-200/60">
              Profile Management
            </p>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Profile &amp; Hero
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
            Update your profile information, photo and resume directly from the
            dashboard.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]"
        >
          {/* LEFT */}

          <div className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Hero Information</h2>

              <div className="mt-6 grid gap-5">
                <Field
                  label="Full Name"
                  value={form.fullName}
                  onChange={(value) => updateField("fullName", value)}
                  required
                />

                <Field
                  label="Professional Title"
                  value={form.professionalTitle}
                  onChange={(value) => updateField("professionalTitle", value)}
                  placeholder="Founder • Digital Product Builder..."
                />

                <TextAreaField
                  label="Hero Headline"
                  value={form.heroHeadline}
                  onChange={(value) => updateField("heroHeadline", value)}
                  rows={3}
                />

                <TextAreaField
                  label="Short Bio"
                  value={form.shortBio}
                  onChange={(value) => updateField("shortBio", value)}
                  rows={4}
                />
              </div>
            </section>

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <h2 className="text-xl font-semibold">About Information</h2>

              <div className="mt-6">
                <TextAreaField
                  label="Long Bio"
                  value={form.longBio}
                  onChange={(value) => updateField("longBio", value)}
                  rows={8}
                  placeholder="Write your longer background story..."
                />
              </div>
            </section>
          </div>

          {/* RIGHT */}

          <div className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
              <h2 className="text-xl font-semibold">Contact Information</h2>

              <div className="mt-6 space-y-5">
                <Field
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(value) => updateField("email", value)}
                />

                <Field
                  label="Phone"
                  value={form.phone}
                  onChange={(value) => updateField("phone", value)}
                />

                <Field
                  label="Location"
                  value={form.location}
                  onChange={(value) => updateField("location", value)}
                />
              </div>
            </section>

            {/* PROFILE PHOTO */}

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
              <div className="flex items-center gap-3">
                <ImageIcon size={18} className="text-cyan-200" />

                <h2 className="text-xl font-semibold">Profile Photo</h2>
              </div>

              <p className="mt-2 text-sm leading-6 text-white/35">
                JPG, PNG or WEBP • Maximum 5 MB
              </p>

              <div className="mt-6">
                {form.profileImage ? (
                  <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.02]">
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={form.profileImage}
                        alt={form.fullName || "Profile photo"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 400px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-white/[0.02]">
                    <div className="text-center">
                      <UserRound size={30} className="mx-auto text-white/20" />

                      <p className="mt-4 text-sm text-white/30">
                        No photo selected
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 grid gap-3">
                <label
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-white/70 transition hover:border-cyan-300/20 hover:bg-white/[0.07] hover:text-white ${
                    uploadingImage ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {uploadingImage ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}

                  {uploadingImage
                    ? "Uploading..."
                    : form.profileImage
                      ? "Choose / Change Photo"
                      : "Choose Photo"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingImage}
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];

                      if (file) {
                        void uploadProfileImage(file);
                      }

                      event.target.value = "";
                    }}
                  />
                </label>

                {form.profileImage && (
                  <button
                    type="button"
                    onClick={removeProfileImage}
                    disabled={uploadingImage}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-3 text-sm text-red-200 transition hover:bg-red-400/[0.08] disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    Remove Photo
                  </button>
                )}
              </div>
            </section>

            {/* RESUME */}

            <section className="rounded-[28px] border border-white/10 bg-white/[0.025] p-6">
              <div className="flex items-center gap-3">
                <FileText size={18} className="text-cyan-200" />

                <h2 className="text-xl font-semibold">Resume</h2>
              </div>

              <p className="mt-2 text-sm leading-6 text-white/35">
                Upload your resume directly. PDF only • Maximum 10 MB.
              </p>

              {form.resumeUrl ? (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan-200">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Resume uploaded</p>

                      <p className="mt-2 truncate text-xs text-white/30">
                        {form.resumeUrl}
                      </p>

                      <a
                        href={form.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-xs text-cyan-200/70 transition hover:text-cyan-200"
                      >
                        Preview Resume
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
                  <FileText size={28} className="mx-auto text-white/20" />

                  <p className="mt-4 text-sm text-white/30">
                    No resume uploaded
                  </p>
                </div>
              )}

              <div className="mt-5 grid gap-3">
                <label
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-white/70 transition hover:border-cyan-300/20 hover:bg-white/[0.07] hover:text-white ${
                    uploadingResume ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {uploadingResume ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}

                  {uploadingResume
                    ? "Uploading..."
                    : form.resumeUrl
                      ? "Choose / Change Resume"
                      : "Choose Resume"}

                  <input
                    type="file"
                    accept="application/pdf"
                    disabled={uploadingResume}
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];

                      if (file) {
                        void uploadResume(file);
                      }

                      event.target.value = "";
                    }}
                  />
                </label>

                {form.resumeUrl && (
                  <button
                    type="button"
                    onClick={removeResume}
                    disabled={uploadingResume}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-red-400/15 bg-red-400/[0.04] px-5 py-3 text-sm text-red-200 transition hover:bg-red-400/[0.08] disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    Remove Resume
                  </button>
                )}
              </div>
            </section>

            {/* STATUS */}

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
              disabled={saving || uploadingImage || uploadingResume}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 font-semibold text-[#07111F] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </main>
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

/* =========================================================
   TEXT AREA
========================================================= */

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-white/50">{label}</label>

      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-cyan-300/30 focus:bg-white/[0.04]"
      />
    </div>
  );
}
