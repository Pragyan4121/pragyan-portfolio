import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   UPDATE SOCIAL LINK
========================================================= */

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const socialLinkId = Number(id);

    if (!Number.isInteger(socialLinkId) || socialLinkId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid social link id.",
        },
        {
          status: 400,
        },
      );
    }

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
       CHECK SOCIAL LINK EXISTS
    ===================================================== */

    const existingSocialLink = await prisma.socialLink.findUnique({
      where: {
        id: socialLinkId,
      },
    });

    if (!existingSocialLink) {
      return NextResponse.json(
        {
          message: "Social link not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       UPDATE SOCIAL LINK
    ===================================================== */

    const socialLink = await prisma.socialLink.update({
      where: {
        id: socialLinkId,
      },

      data: {
        platform,

        url,

        label:
          typeof body.label === "string" && body.label.trim()
            ? body.label.trim()
            : null,

        isVisible:
          typeof body.isVisible === "boolean"
            ? body.isVisible
            : existingSocialLink.isVisible,

        /*
         * IMPORTANT:
         *
         * NO sortOrder here.
         *
         * Editing a social link must NOT
         * change its position.
         *
         * Position is controlled only by
         * drag-and-drop.
         */
      },
    });

    return NextResponse.json({
      success: true,
      socialLink,
    });
  } catch (error) {
    console.error("Social Link PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to update social link.",
      },
      {
        status: 500,
      },
    );
  }
}

/* =========================================================
   DELETE SOCIAL LINK
========================================================= */

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const socialLinkId = Number(id);

    if (!Number.isInteger(socialLinkId) || socialLinkId <= 0) {
      return NextResponse.json(
        {
          message: "Invalid social link id.",
        },
        {
          status: 400,
        },
      );
    }

    /* =====================================================
       CHECK SOCIAL LINK EXISTS
    ===================================================== */

    const existingSocialLink = await prisma.socialLink.findUnique({
      where: {
        id: socialLinkId,
      },

      select: {
        id: true,
        platform: true,
      },
    });

    if (!existingSocialLink) {
      return NextResponse.json(
        {
          message: "Social link not found.",
        },
        {
          status: 404,
        },
      );
    }

    /* =====================================================
       DELETE
    ===================================================== */

    await prisma.socialLink.delete({
      where: {
        id: socialLinkId,
      },
    });

    /* =====================================================
       GET REMAINING LINKS
    ===================================================== */

    const remainingLinks = await prisma.socialLink.findMany({
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          id: "asc",
        },
      ],

      select: {
        id: true,
      },
    });

    /* =====================================================
       NORMALIZE ORDER

       Before:

       1 GitHub
       2 LinkedIn
       3 Facebook
       4 Instagram

       Delete LinkedIn

       Result:

       1 GitHub
       2 Facebook
       3 Instagram
    ===================================================== */

    if (remainingLinks.length > 0) {
      await prisma.$transaction(
        remainingLinks.map((link, index) =>
          prisma.socialLink.update({
            where: {
              id: link.id,
            },

            data: {
              sortOrder: index + 1,
            },
          }),
        ),
      );
    }

    return NextResponse.json({
      success: true,

      message: `"${existingSocialLink.platform}" deleted successfully.`,
    });
  } catch (error) {
    console.error("Social Link DELETE error:", error);

    return NextResponse.json(
      {
        message: "Unable to delete social link.",
      },
      {
        status: 500,
      },
    );
  }
}
