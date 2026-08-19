"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MapPin, Phone, CircleCheck } from "lucide-react";

import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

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

export type PublicContact = {
  id: number;

  eyebrow: string;
  heading: string;

  description: string | null;

  email: string | null;
  phone: string | null;
  location: string | null;

  availabilityText: string | null;

  ctaText: string;
};

type ContactSectionProps = {
  contact: PublicContact | null;

  fallbackEmail: string;
  fallbackLocation: string;

  socialLinks: SocialLink[];
};

/* =========================================================
   SOCIAL ICON
========================================================= */

function SocialIcon({ platform }: { platform: string }) {
  const name = platform.toLowerCase().trim();

  if (name.includes("github")) {
    return <FaGithub size={19} />;
  }

  if (name.includes("linkedin")) {
    return <FaLinkedinIn size={19} />;
  }

  if (name.includes("facebook")) {
    return <FaFacebookF size={19} />;
  }

  if (name.includes("instagram")) {
    return <FaInstagram size={19} />;
  }

  if (name.includes("tiktok")) {
    return <FaTiktok size={19} />;
  }

  if (name === "x" || name.includes("twitter")) {
    return <FaXTwitter size={19} />;
  }

  if (name.includes("youtube")) {
    return <FaYoutube size={19} />;
  }

  return (
    <span className="text-xs font-semibold">
      {platform.slice(0, 2).toUpperCase()}
    </span>
  );
}

/* =========================================================
   CONTACT SECTION
========================================================= */

export default function ContactSection({
  contact,
  fallbackEmail,
  fallbackLocation,
  socialLinks,
}: ContactSectionProps) {
  /*
   * Contact CMS values take priority.
   * Profile values are used only as fallback.
   */

  const eyebrow = contact?.eyebrow || "Get In Touch";

  const heading =
    contact?.heading ||
    "Have an idea, opportunity or something worth building?";

  const description =
    contact?.description ||
    "I'm building my digital presence around products, technology, communication and digital problem-solving. If you would like to connect, collaborate or simply have a conversation, feel free to reach out.";

  const email = contact?.email || fallbackEmail;

  const phone = contact?.phone || "";

  const location = contact?.location || fallbackLocation;

  const availabilityText = contact?.availabilityText || "";

  const ctaText = contact?.ctaText || "Send me an email";

  return (
    <section
      id="contact"
      className="relative z-10 border-t border-white/5 px-6 py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* =====================================================
            CONTACT CARD
        ===================================================== */}

        <div className="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/[0.025]">
          {/* GLOW */}

          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-blue-500/10 blur-[100px]" />

            <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-violet-500/10 blur-[100px]" />
          </div>

          <div className="relative grid gap-12 p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-14">
            {/* =================================================
                LEFT
            ================================================= */}

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.2,
              }}
              transition={{
                duration: 0.5,
              }}
            >
              {/* EYEBROW */}

              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300/70">
                {eyebrow}
              </p>

              {/* HEADING */}

              <h2 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                {heading}
              </h2>

              {/* DESCRIPTION */}

              {description && (
                <p className="mt-7 max-w-2xl whitespace-pre-line text-base leading-8 text-white/45">
                  {description}
                </p>
              )}

              {/* AVAILABILITY */}

              {availabilityText && (
                <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/10 bg-emerald-300/[0.04] px-4 py-2.5 text-sm text-emerald-100/70">
                  <CircleCheck size={16} />

                  {availabilityText}
                </div>
              )}

              {/* BUTTONS */}

              <div className="mt-9 flex flex-wrap gap-4">
                {email && (
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                      email,
                    )}&su=${encodeURIComponent(
                      "Portfolio Inquiry",
                    )}&body=${encodeURIComponent(
                      `Hello Pragyan,

I visited your portfolio and would like to connect with you.

`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 font-semibold text-[#07111F] transition hover:scale-[1.03]"
                  >
                    <Mail size={18} />

                    {ctaText}

                    <ArrowUpRight
                      size={17}
                      className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                )}
              </div>
            </motion.div>

            {/* =================================================
                RIGHT
            ================================================= */}

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.2,
              }}
              transition={{
                duration: 0.5,
                delay: 0.08,
              }}
              className="grid gap-4"
            >
              {/* EMAIL */}

              {email && (
                <div className="rounded-[26px] border border-white/10 bg-[#0A1626]/70 p-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/30">
                    Email
                  </p>

                  <a
                    href={`mailto:${email}`}
                    className="mt-3 flex items-center gap-3 break-all text-lg font-medium text-white/80 transition hover:text-cyan-200"
                  >
                    <Mail size={18} className="shrink-0 text-cyan-200" />

                    {email}
                  </a>
                </div>
              )}

              {/* PHONE */}

              {phone && (
                <div className="rounded-[26px] border border-white/10 bg-[#0A1626]/70 p-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/30">
                    Phone
                  </p>

                  <a
                    href={`tel:${phone}`}
                    className="mt-3 flex items-center gap-3 text-lg font-medium text-white/80 transition hover:text-cyan-200"
                  >
                    <Phone size={18} className="shrink-0 text-cyan-200" />

                    {phone}
                  </a>
                </div>
              )}

              {/* LOCATION */}

              {location && (
                <div className="rounded-[26px] border border-white/10 bg-[#0A1626]/70 p-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/30">
                    Location
                  </p>

                  <div className="mt-3 flex items-center gap-3 text-white/70">
                    <MapPin size={18} className="shrink-0 text-cyan-200" />

                    <span>{location}</span>
                  </div>
                </div>
              )}

              {/* =================================================
                  SOCIAL PROFILES
              ================================================= */}

              <div className="rounded-[26px] border border-white/10 bg-[#0A1626]/70 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-white/30">
                  Social Profiles
                </p>

                {socialLinks.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {socialLinks.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={social.label || social.platform}
                        title={social.label || social.platform}
                        className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/55 transition hover:-translate-y-1 hover:border-cyan-300/20 hover:bg-white/[0.07] hover:text-white"
                      >
                        <SocialIcon platform={social.platform} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-white/30">
                    Social profiles coming soon.
                  </p>
                )}

                <p className="mt-5 text-sm leading-6 text-white/35">
                  Connect with me through my professional and social profiles.
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="flex flex-col gap-5 py-10 text-sm text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Pragyan Thapaliya. All rights reserved.
          </p>

          <p>Built with Next.js • AI-assisted development</p>
        </footer>
      </div>
    </section>
  );
}
