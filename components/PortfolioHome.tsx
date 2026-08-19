"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { ArrowDownRight, ArrowUp, Sparkles } from "lucide-react";

import ProjectShowcase, { PublicProject } from "@/components/ProjectShowcase";

import SkillsSection, { PublicSkillGroup } from "@/components/SkillsSection";

import ExperienceSection, {
  PublicExperience,
} from "@/components/ExperienceSection";

import ContactSection from "@/components/ContactSection";

/* =========================================================
   PROFILE
========================================================= */

type Profile = {
  fullName: string;
  professionalTitle: string | null;
  heroHeadline: string | null;
  shortBio: string | null;
  longBio: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  profileImage: string | null;
};

/* =========================================================
   SOCIAL LINK
========================================================= */

type SocialLink = {
  id: number;
  platform: string;
  url: string;
  label: string | null;
  isVisible: boolean;
  sortOrder: number;
};

/* =========================================================
   ABOUT
========================================================= */

type About = {
  id: number;

  eyebrow: string;
  heading: string;
  subheading: string;

  paragraph1: string | null;
  paragraph2: string | null;
  paragraph3: string | null;

  stat1Value: string | null;
  stat1Label: string | null;

  stat2Value: string | null;
  stat2Label: string | null;

  stat3Value: string | null;
  stat3Label: string | null;
};

/* =========================================================
   CONTACT
========================================================= */

type Contact = {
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

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function PortfolioHome({
  profile,
  projects,
  socialLinks,
  skillGroups,
  experiences,
  about,
  contact,
}: {
  profile: Profile;
  projects: PublicProject[];
  socialLinks: SocialLink[];
  skillGroups: PublicSkillGroup[];
  experiences: PublicExperience[];
  about: About | null;
  contact: Contact | null;
}) {
  const fullName = profile.fullName || "Pragyan Thapaliya";

  const professionalTitle =
    profile.professionalTitle ||
    "Founder • Digital Product Builder • AI-Assisted Web Developer";

  const heroHeadline =
    profile.heroHeadline ||
    "Turning vision into reality with code, AI & design.";

  const shortBio =
    profile.shortBio ||
    "Founder of Delight Digital Tech, building modern websites and AI-assisted digital products.";

  const email = profile.email || "thapaliyap99@gmail.com";

  const location = profile.location || "Bharatpur, Chitwan, Nepal";

  const profileImage = profile.profileImage || "/pragyan.jpg";

  return (
    <main
      id="top"
      className="min-h-screen overflow-x-hidden bg-[#07111F] text-white"
    >
      <div className="relative min-h-screen">
        {/* =====================================================
            BACKGROUND
        ===================================================== */}

        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[10%] top-[-120px] h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-[120px]" />

          <div className="absolute right-[-100px] top-[20%] h-[380px] w-[380px] rounded-full bg-violet-500/10 blur-[120px]" />

          <div className="absolute bottom-[-160px] left-[45%] h-[450px] w-[450px] rounded-full bg-cyan-400/5 blur-[130px]" />
        </div>

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* =====================================================
            STICKY NAVIGATION
        ===================================================== */}

        <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#07111F]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
            {/* LOGO */}

            <a href="#top" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 font-bold">
                PT
              </div>

              <div className="hidden sm:block">
                <p className="font-semibold tracking-tight">{fullName}</p>

                <p className="text-xs text-white/45">Digital Portfolio</p>
              </div>
            </a>

            {/* DESKTOP NAVIGATION */}

            <nav className="hidden items-center gap-8 text-sm text-white/65 md:flex">
              <a href="#about" className="transition hover:text-cyan-200">
                About
              </a>

              <a href="#projects" className="transition hover:text-cyan-200">
                Projects
              </a>

              <a href="#skills" className="transition hover:text-cyan-200">
                Skills
              </a>

              <a href="#experience" className="transition hover:text-cyan-200">
                Experience
              </a>

              <a href="#contact" className="transition hover:text-cyan-200">
                Contact
              </a>
            </nav>

            {/* CONNECT BUTTON */}

            <a
              href="#contact"
              className="rounded-full border border-white/10 bg-white px-5 py-2.5 text-sm font-semibold text-[#07111F] transition hover:scale-[1.03]"
            >
              Let&apos;s Connect
            </a>
          </div>
        </header>

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="relative z-10 mx-auto grid min-h-[calc(100vh-75px)] max-w-7xl items-center gap-12 px-6 pb-20 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
          {/* HERO LEFT */}

          <div className="relative z-10">
            <motion.div
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
              }}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/65"
            >
              <Sparkles size={15} className="text-cyan-300" />

              {professionalTitle}
            </motion.div>

            <motion.h1
              initial={{
                opacity: 0,
                y: 24,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
                delay: 0.08,
              }}
              className="max-w-[760px] bg-gradient-to-r from-white via-blue-200 to-violet-300 bg-clip-text text-5xl font-semibold leading-[1.03] tracking-[-0.05em] text-transparent sm:text-6xl lg:text-[68px] xl:text-[76px]"
            >
              {heroHeadline}
            </motion.h1>

            <motion.p
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.65,
                delay: 0.18,
              }}
              className="mt-8 max-w-[700px] text-base leading-8 text-white/55 sm:text-lg"
            >
              {shortBio}
            </motion.p>

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.65,
                delay: 0.28,
              }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href="#projects"
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 font-semibold text-[#07111F] transition hover:scale-[1.03]"
              >
                Explore My Work
                <ArrowDownRight
                  size={18}
                  className="transition group-hover:translate-x-1 group-hover:translate-y-1"
                />
              </a>

              <a
                href="#contact"
                className="rounded-full border border-white/10 bg-white/[0.03] px-7 py-4 font-medium text-white/75 transition hover:bg-white/[0.07] hover:text-white"
              >
                Contact Me
              </a>
            </motion.div>
          </div>

          {/* HERO RIGHT */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.94,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.8,
              delay: 0.15,
            }}
            className="relative mx-auto w-full max-w-[520px] pb-12 lg:pb-14"
          >
            {/* GLOW */}

            <div className="absolute -inset-8 rounded-[48px] bg-gradient-to-br from-blue-500/10 via-transparent to-violet-500/10 blur-2xl" />

            {/* PHOTO CARD */}

            <div className="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/[0.035] p-3 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101F34] to-[#0A1525]">
                {/* TOP BADGE */}

                <div className="absolute left-5 top-5 z-10 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs text-white/70 backdrop-blur-md">
                  Building digital products
                </div>

                <Image
                  src={profileImage}
                  alt={fullName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />

                {/* BOTTOM GRADIENT */}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#07111F] via-[#07111F]/75 to-transparent" />

                {/* PROJECT TEXT */}

                <div className="absolute inset-x-0 bottom-0 z-10 px-7 pb-8">
                  <p className="text-sm text-white/55">Currently building</p>

                  <h2 className="mt-2 max-w-[390px] text-xl font-semibold leading-snug text-white sm:text-2xl">
                    Sajha Chautari &amp; Dwaar Sewa
                  </h2>
                </div>
              </div>
            </div>

            {/* FOCUS CARD */}

            <div className="absolute -bottom-1 left-[-18px] z-20 min-w-[230px] rounded-[22px] border border-white/10 bg-[#0B1728]/95 px-6 py-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:left-[-28px]">
              <p className="text-xs uppercase tracking-[0.22em] text-white/35">
                Focus
              </p>

              <p className="mt-2 text-base font-medium text-white">
                Build • Learn • Evolve
              </p>
            </div>
          </motion.div>
        </section>

        {/* =====================================================
            ABOUT
        ===================================================== */}

        <section
          id="about"
          className="relative z-10 scroll-mt-24 border-t border-white/5 px-6 py-28 lg:px-10"
        >
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.8fr_1.2fr]">
            {/* ABOUT LEFT */}

            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300/70">
                {about?.eyebrow || "About Me"}
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                {about?.heading || "From communication to"}

                <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                  {about?.subheading || "building digital products."}
                </span>
              </h2>
            </div>

            {/* ABOUT RIGHT */}

            <div>
              {about?.paragraph1 ? (
                <p className="whitespace-pre-line text-lg leading-9 text-white/60">
                  {about.paragraph1}
                </p>
              ) : profile.longBio ? (
                <p className="whitespace-pre-line text-lg leading-9 text-white/60">
                  {profile.longBio}
                </p>
              ) : (
                <p className="text-lg leading-9 text-white/60">
                  I&apos;m {fullName}, a Bachelor in Computer Applications
                  graduate and founder of Delight Digital Tech.
                </p>
              )}

              {about?.paragraph2 && (
                <p className="mt-6 whitespace-pre-line text-lg leading-9 text-white/60">
                  {about.paragraph2}
                </p>
              )}

              {about?.paragraph3 && (
                <p className="mt-6 whitespace-pre-line text-lg leading-9 text-white/60">
                  {about.paragraph3}
                </p>
              )}

              {/* STATS */}

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-3xl font-semibold">
                    {about?.stat1Value || "2024"}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-white/45">
                    {about?.stat1Label || "Founded Delight Digital Tech"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-3xl font-semibold">
                    {about?.stat2Value || `${projects.length}+`}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-white/45">
                    {about?.stat2Label || "Active Product Builds"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-3xl font-semibold">
                    {about?.stat3Value || `${experiences.length}+`}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-white/45">
                    {about?.stat3Label || "Professional Experiences"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            PROJECTS
        ===================================================== */}

        <div className="scroll-mt-24">
          <ProjectShowcase projects={projects} />
        </div>

        {/* =====================================================
            SKILLS
        ===================================================== */}

        <div className="scroll-mt-24">
          <SkillsSection groups={skillGroups} />
        </div>

        {/* =====================================================
            EXPERIENCE
        ===================================================== */}

        <div className="scroll-mt-24">
          <ExperienceSection experiences={experiences} />
        </div>

        {/* =====================================================
            CONTACT
        ===================================================== */}

        <div className="scroll-mt-24">
          <ContactSection
            contact={contact}
            fallbackEmail={email}
            fallbackLocation={location}
            socialLinks={socialLinks}
          />
        </div>

        {/* =====================================================
            BACK TO TOP BUTTON
        ===================================================== */}

        <a
          href="#top"
          aria-label="Back to top"
          title="Back to top"
          className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#0B1728]/90 text-white/70 shadow-2xl shadow-black/30 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-[#10213A] hover:text-cyan-200"
        >
          <ArrowUp size={20} />
        </a>
      </div>
    </main>
  );
}
