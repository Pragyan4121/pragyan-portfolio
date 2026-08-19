import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const about = await prisma.about.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    return NextResponse.json({
      about,
    });
  } catch (error) {
    console.error("About GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load About information.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const existingAbout = await prisma.about.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    const data = {
      eyebrow: String(body.eyebrow || "About Me").trim() || "About Me",

      heading:
        String(body.heading || "From communication to").trim() ||
        "From communication to",

      subheading:
        String(body.subheading || "building digital products.").trim() ||
        "building digital products.",

      paragraph1: String(body.paragraph1 || "").trim() || null,

      paragraph2: String(body.paragraph2 || "").trim() || null,

      paragraph3: String(body.paragraph3 || "").trim() || null,

      stat1Value: String(body.stat1Value || "").trim() || null,

      stat1Label: String(body.stat1Label || "").trim() || null,

      stat2Value: String(body.stat2Value || "").trim() || null,

      stat2Label: String(body.stat2Label || "").trim() || null,

      stat3Value: String(body.stat3Value || "").trim() || null,

      stat3Label: String(body.stat3Label || "").trim() || null,
    };

    const about = existingAbout
      ? await prisma.about.update({
          where: {
            id: existingAbout.id,
          },
          data,
        })
      : await prisma.about.create({
          data,
        });

    return NextResponse.json({
      success: true,
      about,
    });
  } catch (error) {
    console.error("About PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to save About information.",
      },
      {
        status: 500,
      },
    );
  }
}
