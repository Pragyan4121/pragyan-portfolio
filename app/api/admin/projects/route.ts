import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* =========================================================
   GET ALL PROJECTS
========================================================= */

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],

      include: {
        technologies: {
          orderBy: {
            id: "asc",
          },
        },

        slides: {
          orderBy: [
            {
              sortOrder: "asc",
            },
            {
              id: "asc",
            },
          ],
        },
      },
    });

    return NextResponse.json({
      projects,
    });
  } catch (error) {
    console.error("Projects GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load projects.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   CREATE PROJECT
========================================================= */

export async function POST(request: Request) {
  try {
    const body = await request.json();

    /* -----------------------------------------------------
       BASIC VALUES
    ----------------------------------------------------- */

    const title = String(body.title || "").trim();

    const slug = String(body.slug || "").trim();

    if (!title) {
      return NextResponse.json(
        {
          message: "Project title is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!slug) {
      return NextResponse.json(
        {
          message: "Project slug is required.",
        },
        {
          status: 400,
        },
      );
    }

    /* -----------------------------------------------------
       CHECK DUPLICATE SLUG
    ----------------------------------------------------- */

    const existingProject = await prisma.project.findUnique({
      where: {
        slug,
      },
    });

    if (existingProject) {
      return NextResponse.json(
        {
          message: "A project with this slug already exists.",
        },
        {
          status: 409,
        },
      );
    }

    /* -----------------------------------------------------
       AUTOMATIC SORT ORDER

       Existing:
       1
       2
       3

       New project automatically becomes:
       4
    ----------------------------------------------------- */

    const lastProject = await prisma.project.findFirst({
      orderBy: [
        {
          sortOrder: "desc",
        },
        {
          id: "desc",
        },
      ],

      select: {
        sortOrder: true,
      },
    });

    const nextSortOrder = Math.max(0, lastProject?.sortOrder ?? 0) + 1;

    /* -----------------------------------------------------
       TECHNOLOGIES
    ----------------------------------------------------- */

    const technologies = Array.isArray(body.technologies)
      ? body.technologies
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string) => ({
            name: item.trim(),
          }))
      : [];

    /* -----------------------------------------------------
       PROJECT SLIDES

       Slide ordering is also automatic:
       1, 2, 3...
    ----------------------------------------------------- */

    const slides = Array.isArray(body.slides)
      ? body.slides
          .filter((item: unknown) => typeof item === "object" && item !== null)
          .map((item: unknown, index: number) => {
            const slide = item as {
              title?: unknown;
              description?: unknown;
              imageUrl?: unknown;
            };

            return {
              title: String(slide.title || "").trim(),

              description: String(slide.description || "").trim() || null,

              imageUrl: String(slide.imageUrl || "").trim() || null,

              sortOrder: index + 1,
            };
          })
          .filter((slide: { title: string }) => slide.title.length > 0)
      : [];

    /* -----------------------------------------------------
       CREATE
    ----------------------------------------------------- */

    const project = await prisma.project.create({
      data: {
        title,

        slug,

        subtitle: String(body.subtitle || "").trim() || null,

        description: String(body.description || "").trim() || null,

        category: String(body.category || "").trim() || null,

        status:
          String(body.status || "In Development").trim() || "In Development",

        projectUrl: String(body.projectUrl || "").trim() || null,

        githubUrl: String(body.githubUrl || "").trim() || null,

        featured: body.featured === true,

        published: body.published !== false,

        /*
         * IMPORTANT:
         * We ignore body.sortOrder completely.
         */
        sortOrder: nextSortOrder,

        technologies: {
          create: technologies,
        },

        slides: {
          create: slides,
        },
      },

      include: {
        technologies: {
          orderBy: {
            id: "asc",
          },
        },

        slides: {
          orderBy: [
            {
              sortOrder: "asc",
            },
            {
              id: "asc",
            },
          ],
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        project,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Projects POST error:", error);

    return NextResponse.json(
      {
        message: "Unable to create project.",
      },
      {
        status: 500,
      },
    );
  }
}
