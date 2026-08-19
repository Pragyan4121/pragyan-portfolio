import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId)) {
      return NextResponse.json(
        { message: "Invalid project id." },
        { status: 400 },
      );
    }

    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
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
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      project,
    });
  } catch (error) {
    console.error("Project GET error:", error);

    return NextResponse.json(
      { message: "Unable to load project." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId)) {
      return NextResponse.json(
        { message: "Invalid project id." },
        { status: 400 },
      );
    }

    const body = await request.json();

    const title = String(body.title || "").trim();
    const slug = String(body.slug || "").trim();

    if (!title || !slug) {
      return NextResponse.json(
        {
          message: "Project title and slug are required.",
        },
        { status: 400 },
      );
    }

    const duplicateSlug = await prisma.project.findFirst({
      where: {
        slug,
        NOT: {
          id: projectId,
        },
      },
    });

    if (duplicateSlug) {
      return NextResponse.json(
        {
          message: "Another project already uses this slug.",
        },
        { status: 409 },
      );
    }

    const technologies: string[] = Array.isArray(body.technologies)
      ? body.technologies
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string) => item.trim())
      : [];

    const slides = Array.isArray(body.slides)
      ? body.slides
          .filter(
            (slide: unknown) =>
              typeof slide === "object" &&
              slide !== null &&
              "title" in slide &&
              typeof (
                slide as {
                  title?: unknown;
                }
              ).title === "string" &&
              (
                slide as {
                  title: string;
                }
              ).title.trim().length > 0,
          )
          .map(
            (
              slide: {
                title: string;
                description?: string;
                imageUrl?: string;
              },
              index: number,
            ) => ({
              title: slide.title.trim(),
              description: slide.description?.trim() || null,
              imageUrl: slide.imageUrl?.trim() || null,
              sortOrder: index,
            }),
          )
      : [];

    const project = await prisma.$transaction(async (tx) => {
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

      return tx.project.update({
        where: {
          id: projectId,
        },
        data: {
          title,
          slug,
          subtitle: body.subtitle?.trim() || null,
          description: body.description?.trim() || null,
          category: body.category?.trim() || null,
          status: body.status?.trim() || "In Development",
          featured: Boolean(body.featured),
          published:
            typeof body.published === "boolean" ? body.published : true,
          projectUrl: body.projectUrl?.trim() || null,
          githubUrl: body.githubUrl?.trim() || null,
          sortOrder: Number(body.sortOrder) || 0,

          technologies: {
            create: technologies.map((technology) => ({
              name: technology,
            })),
          },

          slides: {
            create: slides,
          },
        },
        include: {
          technologies: true,
          slides: {
            orderBy: {
              sortOrder: "asc",
            },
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
      { message: "Unable to update project." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId)) {
      return NextResponse.json(
        { message: "Invalid project id." },
        { status: 400 },
      );
    }

    await prisma.project.delete({
      where: {
        id: projectId,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Project DELETE error:", error);

    return NextResponse.json(
      { message: "Unable to delete project." },
      { status: 500 },
    );
  }
}
