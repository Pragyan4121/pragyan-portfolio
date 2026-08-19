import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const groups = await prisma.skillGroup.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      include: {
        skills: {
          orderBy: {
            sortOrder: "asc",
          },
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

    const skills = Array.isArray(body.skills)
      ? body.skills
          .filter(
            (item: unknown) =>
              typeof item === "string" && item.trim().length > 0,
          )
          .map((item: string, index: number) => ({
            name: item.trim(),
            sortOrder: index,
          }))
      : [];

    const group = await prisma.skillGroup.create({
      data: {
        title,
        sortOrder: Number(body.sortOrder) || 0,

        skills: {
          create: skills,
        },
      },

      include: {
        skills: {
          orderBy: {
            sortOrder: "asc",
          },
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
