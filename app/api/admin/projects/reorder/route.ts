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
          message: "One or more project IDs are invalid.",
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
          message: "Duplicate project IDs are not allowed.",
        },
        {
          status: 400,
        },
      );
    }

    /* ================================================
       VERIFY PROJECTS EXIST
    ================================================= */

    const existingProjects = await prisma.project.findMany({
      where: {
        id: {
          in: items.map((item: ReorderItem) => item.id),
        },
      },

      select: {
        id: true,
      },
    });

    if (existingProjects.length !== items.length) {
      return NextResponse.json(
        {
          message: "One or more project records do not exist.",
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
        prisma.project.update({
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
       RETURN UPDATED PROJECTS
    ================================================= */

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
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Project reorder error:", error);

    return NextResponse.json(
      {
        message: "Unable to reorder projects.",
      },
      {
        status: 500,
      },
    );
  }
}
