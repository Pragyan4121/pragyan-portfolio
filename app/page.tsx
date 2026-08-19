import PortfolioHome from "@/components/PortfolioHome";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    databaseProfile,
    databaseProjects,
    databaseSocialLinks,
    databaseSkillGroups,
    databaseExperiences,
    databaseAbout,
    databaseContact,
  ] = await Promise.all([
    // PROFILE
    prisma.profile.findFirst({
      orderBy: {
        id: "asc",
      },
    }),

    // PROJECTS
    prisma.project.findMany({
      where: {
        published: true,
      },

      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          createdAt: "desc",
        },
      ],

      include: {
        technologies: {
          orderBy: {
            id: "asc",
          },
        },

        slides: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    }),

    // SOCIAL LINKS
    prisma.socialLink.findMany({
      where: {
        isVisible: true,
      },

      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],
    }),

    // SKILLS
    prisma.skillGroup.findMany({
      orderBy: {
        sortOrder: "asc",
      },

      include: {
        skills: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    }),

    // EXPERIENCE
    prisma.experience.findMany({
      orderBy: {
        sortOrder: "asc",
      },

      include: {
        highlights: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    }),

    // ABOUT
    prisma.about.findFirst({
      orderBy: {
        id: "asc",
      },
    }),

    // CONTACT
    prisma.contact.findFirst({
      orderBy: {
        id: "asc",
      },
    }),
  ]);

  const profile = {
    fullName: databaseProfile?.fullName || "Pragyan Thapaliya",

    professionalTitle:
      databaseProfile?.professionalTitle ||
      "Founder • Digital Product Builder • AI-Assisted Web Developer",

    heroHeadline:
      databaseProfile?.heroHeadline ||
      "Turning vision into reality with code, AI & design.",

    shortBio:
      databaseProfile?.shortBio ||
      "Founder of Delight Digital Tech, building modern websites and AI-assisted digital products.",

    longBio: databaseProfile?.longBio || null,

    email: databaseProfile?.email || "thapaliyap99@gmail.com",

    phone: databaseProfile?.phone || null,

    location: databaseProfile?.location || "Bharatpur, Chitwan, Nepal",

    profileImage: databaseProfile?.profileImage || "/pragyan.jpg",
  };

  return (
    <PortfolioHome
      profile={profile}
      projects={databaseProjects}
      socialLinks={databaseSocialLinks}
      skillGroups={databaseSkillGroups}
      experiences={databaseExperiences}
      about={databaseAbout}
      contact={databaseContact}
    />
  );
}
