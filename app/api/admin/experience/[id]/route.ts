import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   UPDATE EXPERIENCE
========================================================= */

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const experienceId = Number(id);

    if (!Number.isInteger(experienceId) || experienceId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid experience id.",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json();

    const role = String(body.role || "").trim();

    const company = String(body.company || "").trim();

    if (!role) {
      return NextResponse.json(
        {
          message: "Role is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!company) {
      return NextResponse.json(
        {
          message: "Company is required.",
        },
        {
          status: 400,
        },
      );
    }

    const existingExperience = await prisma.experience.findUnique({
      where: {
        id: experienceId,
      },
    });

    if (!existingExperience) {
      return NextResponse.json(
        {
          message: "Experience not found.",
        },
        {
          status: 404,
        },
      );
    }

    const highlights = Array.isArray(body.highlights)
      ? body.highlights
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string, index: number) => ({
            text: item.trim(),

            // Always positive.
            sortOrder: index + 1,
          }))
      : [];

    /*
     * IMPORTANT:
     *
     * We deliberately DO NOT accept body.sortOrder here.
     *
     * Editing an Experience changes its content only.
     * Position is controlled exclusively by drag-and-drop.
     */
    const experience = await prisma.$transaction(async (tx) => {
      await tx.experienceHighlight.deleteMany({
        where: {
          experienceId,
        },
      });

      return tx.experience.update({
        where: {
          id: experienceId,
        },

        data: {
          period:
            typeof body.period === "string" && body.period.trim()
              ? body.period.trim()
              : null,

          role,

          company,

          description:
            typeof body.description === "string" && body.description.trim()
              ? body.description.trim()
              : null,

          highlights: {
            create: highlights,
          },

          // sortOrder intentionally untouched.
        },

        include: {
          highlights: {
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
      experience,
    });
  } catch (error) {
    console.error("Experience PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to update experience.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   DELETE EXPERIENCE
========================================================= */

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const experienceId = Number(id);

    if (!Number.isInteger(experienceId) || experienceId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid experience id.",
        },
        {
          status: 400,
        },
      );
    }

    const existingExperience = await prisma.experience.findUnique({
      where: {
        id: experienceId,
      },
    });

    if (!existingExperience) {
      return NextResponse.json(
        {
          message: "Experience not found.",
        },
        {
          status: 404,
        },
      );
    }

    /*
     * Delete the Experience and its Highlights.
     */
    await prisma.$transaction(async (tx) => {
      await tx.experienceHighlight.deleteMany({
        where: {
          experienceId,
        },
      });

      await tx.experience.delete({
        where: {
          id: experienceId,
        },
      });
    });

    /*
     * Load remaining records in their current order.
     */
    const remainingExperiences = await prisma.experience.findMany({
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

    /*
     * Normalize:
     *
     * If we previously had:
     *
     * 1
     * 2
     * 3
     * 4
     *
     * and delete #2,
     *
     * database becomes:
     *
     * 1
     * 2
     * 3
     *
     * instead of:
     *
     * 1
     * 3
     * 4
     */
    if (remainingExperiences.length > 0) {
      await prisma.$transaction(
        remainingExperiences.map((experience, index) =>
          prisma.experience.update({
            where: {
              id: experience.id,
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
      message: "Experience deleted successfully.",
    });
  } catch (error) {
    console.error("Experience DELETE error:", error);

    return NextResponse.json(
      {
        message: "Unable to delete experience.",
      },
      {
        status: 500,
      },
    );
  }
}
