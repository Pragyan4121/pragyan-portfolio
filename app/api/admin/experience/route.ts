import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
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
      experiences,
    });
  } catch (error) {
    console.error("Experience GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load experience.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  try {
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

    const highlights = Array.isArray(body.highlights)
      ? body.highlights
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string, index: number) => ({
            text: item.trim(),

            // Highlight order starts from 1.
            sortOrder: index + 1,
          }))
      : [];

    /*
     * Find the current highest Experience sort order.
     *
     * Example:
     * existing: 1, 2
     * new record: 3
     */
    const lastExperience = await prisma.experience.findFirst({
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

    const highestExistingOrder = Math.max(0, lastExperience?.sortOrder ?? 0);

    const nextSortOrder = highestExistingOrder + 1;

    const experience = await prisma.experience.create({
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

        // Automatically assigned.
        sortOrder: nextSortOrder,

        highlights: {
          create: highlights,
        },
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

    return NextResponse.json(
      {
        success: true,
        experience,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Experience POST error:", error);

    return NextResponse.json(
      {
        message: "Unable to create experience.",
      },
      {
        status: 500,
      },
    );
  }
}
