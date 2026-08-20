import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   UPDATE SKILL GROUP
========================================================= */

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid skill group id.",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json();

    const title = String(body.title || "").trim();

    if (!title) {
      return NextResponse.json(
        {
          message: "Skill group title is required.",
        },
        {
          status: 400,
        },
      );
    }

    /* =====================================================
       CHECK GROUP EXISTS
    ===================================================== */

    const existingGroup = await prisma.skillGroup.findUnique({
      where: {
        id: groupId,
      },
    });

    if (!existingGroup) {
      return NextResponse.json(
        {
          message: "Skill group not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       SKILLS

       Skills are normalized automatically:
       1, 2, 3...
    ===================================================== */

    const skills = Array.isArray(body.skills)
      ? body.skills
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string, index: number) => ({
            name: item.trim(),
            sortOrder: index + 1,
          }))
      : [];

    /* =====================================================
       UPDATE
    ===================================================== */

    const group = await prisma.$transaction(async (tx) => {
      /*
       * Remove old skills.
       */
      await tx.skill.deleteMany({
        where: {
          skillGroupId: groupId,
        },
      });

      /*
       * Update group.
       *
       * IMPORTANT:
       * sortOrder is not changed here.
       * Group order is controlled only by drag-and-drop.
       */
      return tx.skillGroup.update({
        where: {
          id: groupId,
        },

        data: {
          title,

          skills: {
            create: skills,
          },

          /*
           * NO sortOrder.
           */
        },

        include: {
          skills: {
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
      group,
    });
  } catch (error) {
    console.error("Skill group PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to update skill group.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   DELETE SKILL GROUP
========================================================= */

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid skill group id.",
        },
        {
          status: 400,
        },
      );
    }

    /* =====================================================
       CHECK GROUP EXISTS
    ===================================================== */

    const existingGroup = await prisma.skillGroup.findUnique({
      where: {
        id: groupId,
      },

      select: {
        id: true,
        title: true,
      },
    });

    if (!existingGroup) {
      return NextResponse.json(
        {
          message: "Skill group not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       DELETE GROUP + SKILLS
    ===================================================== */

    await prisma.$transaction(async (tx) => {
      await tx.skill.deleteMany({
        where: {
          skillGroupId: groupId,
        },
      });

      await tx.skillGroup.delete({
        where: {
          id: groupId,
        },
      });
    });

    /* =====================================================
       NORMALIZE REMAINING GROUP ORDER
    ===================================================== */

    const remainingGroups = await prisma.skillGroup.findMany({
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

    if (remainingGroups.length > 0) {
      await prisma.$transaction(
        remainingGroups.map((group, index) =>
          prisma.skillGroup.update({
            where: {
              id: group.id,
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
      message: `"${existingGroup.title}" deleted successfully.`,
    });
  } catch (error) {
    console.error("Skill group DELETE error:", error);

    return NextResponse.json(
      {
        message: "Unable to delete skill group.",
      },
      {
        status: 500,
      },
    );
  }
}
