import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ReorderItem = {
  id: number;
};

type IncomingItem = {
  id?: unknown;
};

export async function PUT(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("items" in body) ||
      !Array.isArray((body as { items?: unknown }).items)
    ) {
      return NextResponse.json(
        {
          message: "Items must be an array.",
        },
        {
          status: 400,
        },
      );
    }

    const incomingItems = (
      body as {
        items: unknown[];
      }
    ).items;

    const items: ReorderItem[] = incomingItems
      .map((item: unknown): ReorderItem => {
        if (typeof item === "object" && item !== null && "id" in item) {
          const incoming = item as IncomingItem;

          return {
            id: Number(incoming.id),
          };
        }

        return {
          id: NaN,
        };
      })
      .filter(
        (item: ReorderItem): boolean =>
          Number.isInteger(item.id) && item.id > 0,
      );

    if (items.length !== incomingItems.length) {
      return NextResponse.json(
        {
          message: "One or more skill group IDs are invalid.",
        },
        {
          status: 400,
        },
      );
    }

    /* ================================================
       DUPLICATE CHECK
    ================================================= */

    const uniqueIds = new Set<number>(
      items.map((item: ReorderItem) => item.id),
    );

    if (uniqueIds.size !== items.length) {
      return NextResponse.json(
        {
          message: "Duplicate skill group IDs are not allowed.",
        },
        {
          status: 400,
        },
      );
    }

    /* ================================================
       VERIFY SKILL GROUPS EXIST
    ================================================= */

    const existingSkillGroups = await prisma.skillGroup.findMany({
      where: {
        id: {
          in: items.map((item: ReorderItem) => item.id),
        },
      },

      select: {
        id: true,
      },
    });

    if (existingSkillGroups.length !== items.length) {
      return NextResponse.json(
        {
          message: "One or more skill groups do not exist.",
        },
        {
          status: 400,
        },
      );
    }

    /* ================================================
       SAVE NEW ORDER
    ================================================= */

    await prisma.$transaction(
      items.map((item: ReorderItem, index: number) =>
        prisma.skillGroup.update({
          where: {
            id: item.id,
          },

          data: {
            sortOrder: index + 1,
          },
        }),
      ),
    );

    /* ================================================
       RETURN UPDATED GROUPS
    ================================================= */

    const skillGroups = await prisma.skillGroup.findMany({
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
      success: true,
      skillGroups,
    });
  } catch (error) {
    console.error("Skill group reorder error:", error);

    return NextResponse.json(
      {
        message: "Unable to reorder skill groups.",
      },
      {
        status: 500,
      },
    );
  }
}
