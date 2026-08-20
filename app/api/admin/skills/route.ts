import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* =========================================================
   GET SKILL GROUPS
========================================================= */

export async function GET() {
  try {
    const groups = await prisma.skillGroup.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],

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

    return NextResponse.json({
      groups,
    });
  } catch (error) {
    console.error("Skills GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load skills.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   CREATE SKILL GROUP
========================================================= */

export async function POST(request: Request) {
  try {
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
       AUTOMATIC GROUP SORT ORDER

       Existing:
       1
       2
       3

       New group:
       4
    ===================================================== */

    const lastGroup = await prisma.skillGroup.findFirst({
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

    const nextSortOrder = Math.max(0, lastGroup?.sortOrder ?? 0) + 1;

    /* =====================================================
       SKILLS

       Skills inside the group are automatically:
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
       CREATE GROUP
    ===================================================== */

    const group = await prisma.skillGroup.create({
      data: {
        title,

        /*
         * IMPORTANT:
         * body.sortOrder is intentionally ignored.
         */
        sortOrder: nextSortOrder,

        skills: {
          create: skills,
        },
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

    return NextResponse.json(
      {
        success: true,
        group,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Skills POST error:", error);

    return NextResponse.json(
      {
        message: "Unable to create skill group.",
      },
      {
        status: 500,
      },
    );
  }
}
