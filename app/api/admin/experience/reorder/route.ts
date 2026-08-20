import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ReorderItem = {
  id: number;
};

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (!Array.isArray(body.items)) {
      return NextResponse.json(
        {
          message: "Items must be an array.",
        },
        {
          status: 400,
        },
      );
    }

    const items: ReorderItem[] = body.items
      .map((item: unknown) => {
        if (typeof item === "object" && item !== null && "id" in item) {
          return {
            id: Number((item as { id: unknown }).id),
          };
        }

        return {
          id: NaN,
        };
      })
      .filter((item: ReorderItem) => Number.isInteger(item.id) && item.id > 0);

    if (items.length !== body.items.length) {
      return NextResponse.json(
        {
          message: "One or more experience IDs are invalid.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Prevent duplicate IDs.
     */
    const uniqueIds = new Set(items.map((item) => item.id));

    if (uniqueIds.size !== items.length) {
      return NextResponse.json(
        {
          message: "Duplicate experience IDs are not allowed.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Verify that every submitted experience actually exists.
     */
    const existingExperiences = await prisma.experience.findMany({
      where: {
        id: {
          in: items.map((item) => item.id),
        },
      },

      select: {
        id: true,
      },
    });

    if (existingExperiences.length !== items.length) {
      return NextResponse.json(
        {
          message: "One or more experience records do not exist.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Normalize order to:
     *
     * 1
     * 2
     * 3
     * 4...
     */
    await prisma.$transaction(
      items.map((item, index) =>
        prisma.experience.update({
          where: {
            id: item.id,
          },

          data: {
            sortOrder: index + 1,
          },
        }),
      ),
    );

    const experiences = await prisma.experience.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],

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

    return NextResponse.json({
      success: true,
      experiences,
    });
  } catch (error) {
    console.error("Experience reorder error:", error);

    return NextResponse.json(
      {
        message: "Unable to reorder experience.",
      },
      {
        status: 500,
      },
    );
  }
}
