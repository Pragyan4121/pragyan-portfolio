"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  Link2,
  LoaderCircle,
  LogOut,
  PencilLine,
  Settings2,
  UserRound,
  Wrench,
  Mail,
} from "lucide-react";

type DashboardCard = {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
  status: string;
};

const dashboardCards: DashboardCard[] = [
  {
    title: "Profile & Hero",
    description:
      "Manage your name, professional title, hero headline, biography, contact information and profile image.",
    href: "/admin/profile",
    icon: UserRound,
    status: "Manage Profile",
  },

  {
    title: "About Section",
    description:
      "Edit your About heading, biography paragraphs and portfolio statistics from the dashboard.",
    href: "/admin/about",
    icon: PencilLine,
    status: "Manage About",
  },

  {
    title: "Projects",
    description:
      "Create and edit portfolio projects, technologies, project links, screenshots and interactive albums.",
    href: "/admin/projects",
    icon: FolderKanban,
    status: "Manage Projects",
  },

  {
    title: "Skills & Tools",
    description:
      "Organize skills into groups such as frontend, backend, databases, AI tools, development tools and marketing.",
    href: "/admin/skills",
    icon: Wrench,
    status: "Manage Skills",
  },

  {
    title: "Experience",
    description:
      "Manage your professional roles, companies, periods, descriptions and individual experience highlights.",
    href: "/admin/experience",
    icon: BriefcaseBusiness,
    status: "Manage Experience",
  },

  {
    title: "Social Links",
    description:
      "Manage LinkedIn, GitHub, Facebook, Instagram, TikTok, YouTube and other public social profiles.",
    href: "/admin/social-links",
    icon: Link2,
    status: "Manage Socials",
  },
  {
    title: "Contact",
    description:
      "Manage your contact heading, message, email, phone, location, availability and call-to-action.",
    href: "/admin/contact",
    icon: Mail,
    status: "Manage Contact",
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);

  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    try {
      setLoggingOut(true);
      setLogoutError("");

      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }

      router.push("/admin/login");

      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );

      setLoggingOut(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111F] text-white">
      {/* =====================================================
          BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-150px] top-[-120px] h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-[130px]" />

        <div className="absolute right-[-120px] top-[20%] h-[420px] w-[420px] rounded-full bg-violet-500/10 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[40%] h-[420px] w-[420px] rounded-full bg-cyan-400/5 blur-[130px]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div className="relative z-10 mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12">
        {/* =====================================================
            TOP NAV
        ===================================================== */}

        <header className="flex flex-col gap-5 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan-200">
              <LayoutDashboard size={22} />
            </div>

            <div>
              <p className="text-lg font-semibold tracking-tight">
                Portfolio Admin
              </p>

              <p className="mt-1 text-xs text-white/35">
                Content Management Dashboard
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm text-white/60 transition hover:border-cyan-300/20 hover:bg-white/[0.06] hover:text-white"
            >
              <Globe2 size={16} />
              View Portfolio
              <ArrowUpRight size={15} />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-full border border-red-400/15 bg-red-400/[0.05] px-5 py-2.5 text-sm text-red-200 transition hover:border-red-400/25 hover:bg-red-400/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingOut ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <LogOut size={16} />
              )}

              {loggingOut ? "Signing Out..." : "Sign Out"}
            </button>
          </div>
        </header>

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="py-12 sm:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/10 bg-cyan-300/[0.04] px-4 py-2 text-xs uppercase tracking-[0.18em] text-cyan-200/60">
                <Settings2 size={14} />
                Admin Control Center
              </div>

              <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                Manage your
                <span className="block bg-gradient-to-r from-blue-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                  digital portfolio.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/45">
                Update your public portfolio from one dashboard. Changes saved
                in each section are stored in PostgreSQL and can be reflected on
                your public website without manually editing frontend content.
              </p>
            </div>

            <div className="grid min-w-[260px] grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <p className="text-3xl font-semibold">
                  {dashboardCards.length}
                </p>

                <p className="mt-2 text-xs uppercase tracking-[0.15em] text-white/30">
                  CMS Modules
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <p className="text-3xl font-semibold">Live</p>

                <p className="mt-2 text-xs uppercase tracking-[0.15em] text-white/30">
                  Portfolio
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {logoutError && (
          <div className="mb-7 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-200">
            {logoutError}
          </div>
        )}

        {/* =====================================================
            MANAGEMENT CARDS
        ===================================================== */}

        <section>
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-white/30">
                Content Management
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                Portfolio Sections
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {dashboardCards.map((card, index) => {
              const Icon = card.icon;

              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/20 hover:bg-white/[0.04]"
                >
                  {/* Card glow */}

                  <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-cyan-300/[0.03] blur-3xl transition group-hover:bg-cyan-300/[0.08]" />

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan-200 transition group-hover:border-cyan-300/20 group-hover:bg-cyan-300/[0.06]">
                        <Icon size={21} />
                      </div>

                      <span className="font-mono text-xs text-white/20">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-semibold">{card.title}</h3>

                    <p className="mt-3 min-h-[84px] text-sm leading-7 text-white/40">
                      {card.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-5">
                      <span className="text-sm font-medium text-white/50 transition group-hover:text-cyan-200">
                        {card.status}
                      </span>

                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.025] text-white/35 transition group-hover:border-cyan-300/20 group-hover:bg-white/[0.07] group-hover:text-white">
                        <ArrowUpRight size={16} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="mt-12 flex flex-col gap-4 border-t border-white/[0.07] py-8 text-xs text-white/25 sm:flex-row sm:items-center sm:justify-between">
          <p>Portfolio Administration</p>

          <p>Next.js • Prisma • PostgreSQL</p>
        </footer>
      </div>
    </main>
  );
}
