import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const socialLinkId = Number(id);

    if (!Number.isInteger(socialLinkId)) {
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

    if (!platform || !url) {
      return NextResponse.json(
        {
          message: "Platform and URL are required.",
        },
        {
          status: 400,
        },
      );
    }

    const socialLink = await prisma.socialLink.update({
      where: {
        id: socialLinkId,
      },

      data: {
        platform,
        url,
        label: body.label?.trim() || null,
        isVisible: typeof body.isVisible === "boolean" ? body.isVisible : true,
        sortOrder: Number(body.sortOrder) || 0,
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

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const socialLinkId = Number(id);

    if (!Number.isInteger(socialLinkId)) {
      return NextResponse.json(
        {
          message: "Invalid social link id.",
        },
        {
          status: 400,
        },
      );
    }

    await prisma.socialLink.delete({
      where: {
        id: socialLinkId,
      },
    });

    return NextResponse.json({
      success: true,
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
