import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const experienceId = Number(id);

    if (!Number.isInteger(experienceId)) {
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

    if (!role || !company) {
      return NextResponse.json(
        {
          message: "Role and company are required.",
        },
        {
          status: 400,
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
            sortOrder: index,
          }))
      : [];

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
          period: body.period?.trim() || null,
          role,
          company,
          description: body.description?.trim() || null,
          sortOrder: Number(body.sortOrder) || 0,

          highlights: {
            create: highlights,
          },
        },

        include: {
          highlights: {
            orderBy: {
              sortOrder: "asc",
            },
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

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const experienceId = Number(id);

    if (!Number.isInteger(experienceId)) {
      return NextResponse.json(
        {
          message: "Invalid experience id.",
        },
        {
          status: 400,
        },
      );
    }

    await prisma.experience.delete({
      where: {
        id: experienceId,
      },
    });

    return NextResponse.json({
      success: true,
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
