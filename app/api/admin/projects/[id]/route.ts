import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   UPDATE PROJECT
========================================================= */

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid project id.",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json();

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

    /* =====================================================
       CHECK PROJECT EXISTS
    ===================================================== */

    const existingProject = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!existingProject) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       CHECK DUPLICATE SLUG
    ===================================================== */

    const duplicateSlug = await prisma.project.findFirst({
      where: {
        slug,

        NOT: {
          id: projectId,
        },
      },

      select: {
        id: true,
      },
    });

    if (duplicateSlug) {
      return NextResponse.json(
        {
          message: "Another project already uses this slug.",
        },
        {
          status: 409,
        },
      );
    }

    /* =====================================================
       TECHNOLOGIES
    ===================================================== */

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

    /* =====================================================
       SLIDES

       Slide sort order is automatically:
       1, 2, 3...
    ===================================================== */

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
          .filter(
            (slide: {
              title: string;
              description: string | null;
              imageUrl: string | null;
              sortOrder: number;
            }) => slide.title.length > 0,
          )
      : [];

    /* =====================================================
       UPDATE USING TRANSACTION
    ===================================================== */

    const project = await prisma.$transaction(async (tx) => {
      /*
       * Remove old technologies.
       */
      await tx.projectTechnology.deleteMany({
        where: {
          projectId,
        },
      });

      /*
       * Remove old slides.
       */
      await tx.projectSlide.deleteMany({
        where: {
          projectId,
        },
      });

      /*
       * Update project.
       *
       * IMPORTANT:
       * sortOrder is NOT changed here.
       *
       * Project position is controlled only
       * through drag-and-drop.
       */
      return tx.project.update({
        where: {
          id: projectId,
        },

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
           * NO sortOrder here.
           */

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
    });

    return NextResponse.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Project PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to update project.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   DELETE PROJECT
========================================================= */

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid project id.",
        },
        {
          status: 400,
        },
      );
    }

    /* =====================================================
       CHECK PROJECT EXISTS
    ===================================================== */

    const existingProject = await prisma.project.findUnique({
      where: {
        id: projectId,
      },

      select: {
        id: true,
        title: true,
      },
    });

    if (!existingProject) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       DELETE PROJECT + RELATED DATA
    ===================================================== */

    await prisma.$transaction(async (tx) => {
      await tx.projectTechnology.deleteMany({
        where: {
          projectId,
        },
      });

      await tx.projectSlide.deleteMany({
        where: {
          projectId,
        },
      });

      await tx.project.delete({
        where: {
          id: projectId,
        },
      });
    });

    /* =====================================================
       GET REMAINING PROJECTS
    ===================================================== */

    const remainingProjects = await prisma.project.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],

      select: {
        id: true,
      },
    });

    /* =====================================================
       NORMALIZE ORDER

       Example:

       Before:
       1
       2
       3
       4

       Delete #2

       After:
       1
       2
       3
    ===================================================== */

    if (remainingProjects.length > 0) {
      await prisma.$transaction(
        remainingProjects.map((project, index) =>
          prisma.project.update({
            where: {
              id: project.id,
            },

            data: {
              sortOrder: index + 1,
            },
          }),
        ),
      );
    }

    return NextResponse.json({
      success: true,

      message: `"${existingProject.title}" deleted successfully.`,
    });
  } catch (error) {
    console.error("Project DELETE error:", error);

    return NextResponse.json(
      {
        message: "Unable to delete project.",
      },
      {
        status: 500,
      },
    );
  }
}
