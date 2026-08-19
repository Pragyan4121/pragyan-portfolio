import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const experiences = await prisma.experience.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      include: {
        highlights: {
          orderBy: {
            sortOrder: "asc",
          },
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
            sortOrder: index,
          }))
      : [];

    const experience = await prisma.experience.create({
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
