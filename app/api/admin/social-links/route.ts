import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const socialLinks = await prisma.socialLink.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],
    });

    return NextResponse.json({
      socialLinks,
    });
  } catch (error) {
    console.error("Social Links GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load social links.",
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

    const platform = String(body.platform || "").trim();
    const url = String(body.url || "").trim();

    if (!platform) {
      return NextResponse.json(
        {
          message: "Platform name is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!url) {
      return NextResponse.json(
        {
          message: "Social profile URL is required.",
        },
        {
          status: 400,
        },
      );
    }

    const socialLink = await prisma.socialLink.create({
      data: {
        platform,
        url,
        label: body.label?.trim() || null,
        isVisible: typeof body.isVisible === "boolean" ? body.isVisible : true,
        sortOrder: Number(body.sortOrder) || 0,
      },
    });

    return NextResponse.json(
      {
        success: true,
        socialLink,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Social Links POST error:", error);

    return NextResponse.json(
      {
        message: "Unable to create social link.",
      },
      {
        status: 500,
      },
    );
  }
}
