import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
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

    return NextResponse.json({
      projects,
    });
  } catch (error) {
    console.error("Projects GET error:", error);

    return NextResponse.json(
      { message: "Unable to load projects." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title = String(body.title || "").trim();
    const slug = String(body.slug || "").trim();

    if (!title) {
      return NextResponse.json(
        { message: "Project title is required." },
        { status: 400 },
      );
    }

    if (!slug) {
      return NextResponse.json(
        { message: "Project slug is required." },
        { status: 400 },
      );
    }

    const existingSlug = await prisma.project.findUnique({
      where: {
        slug,
      },
    });

    if (existingSlug) {
      return NextResponse.json(
        { message: "That project slug already exists." },
        { status: 409 },
      );
    }

    const project = await prisma.project.create({
      data: {
        title,
        slug,
        subtitle: body.subtitle?.trim() || null,
        description: body.description?.trim() || null,
        category: body.category?.trim() || null,
        status: body.status?.trim() || "In Development",
        featured: Boolean(body.featured),
        published: typeof body.published === "boolean" ? body.published : true,
        projectUrl: body.projectUrl?.trim() || null,
        githubUrl: body.githubUrl?.trim() || null,
        sortOrder: Number(body.sortOrder) || 0,

        technologies: {
          create: Array.isArray(body.technologies)
            ? body.technologies
                .filter(
                  (item: unknown) =>
                    typeof item === "string" && item.trim().length > 0,
                )
                .map((technology: string) => ({
                  name: technology.trim(),
                }))
            : [],
        },

        slides: {
          create: Array.isArray(body.slides)
            ? body.slides
                .filter(
                  (slide: unknown) =>
                    typeof slide === "object" &&
                    slide !== null &&
                    "title" in slide &&
                    typeof (slide as { title?: unknown }).title === "string" &&
                    (slide as { title: string }).title.trim().length > 0,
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
            : [],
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

    return NextResponse.json(
      {
        success: true,
        project,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Projects POST error:", error);

    return NextResponse.json(
      { message: "Unable to create project." },
      { status: 500 },
    );
  }
}
