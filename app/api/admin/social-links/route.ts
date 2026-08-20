import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* =========================================================
   GET SOCIAL LINKS
========================================================= */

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

/* =========================================================
   CREATE SOCIAL LINK
========================================================= */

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

    /* =====================================================
       AUTOMATIC SORT ORDER

       Existing:
       1
       2
       3

       New social link:
       4
    ===================================================== */

    const lastSocialLink = await prisma.socialLink.findFirst({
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

    const nextSortOrder = Math.max(0, lastSocialLink?.sortOrder ?? 0) + 1;

    /* =====================================================
       CREATE
    ===================================================== */

    const socialLink = await prisma.socialLink.create({
      data: {
        platform,

        url,

        label:
          typeof body.label === "string" && body.label.trim()
            ? body.label.trim()
            : null,

        isVisible: typeof body.isVisible === "boolean" ? body.isVisible : true,

        /*
         * IMPORTANT:
         * body.sortOrder is ignored.
         */
        sortOrder: nextSortOrder,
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
