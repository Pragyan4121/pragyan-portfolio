import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const contact = await prisma.contact.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    return NextResponse.json({
      contact,
    });
  } catch (error) {
    console.error("Contact GET error:", error);

    return NextResponse.json(
      {
        message: "Unable to load contact information.",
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

    const existingContact = await prisma.contact.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    const data = {
      eyebrow: String(body.eyebrow || "Contact").trim() || "Contact",

      heading:
        String(body.heading || "Let's build something meaningful.").trim() ||
        "Let's build something meaningful.",

      description: String(body.description || "").trim() || null,

      email: String(body.email || "").trim() || null,

      phone: String(body.phone || "").trim() || null,

      location: String(body.location || "").trim() || null,

      availabilityText: String(body.availabilityText || "").trim() || null,

      ctaText:
        String(body.ctaText || "Send me an email").trim() || "Send me an email",
    };

    const contact = existingContact
      ? await prisma.contact.update({
          where: {
            id: existingContact.id,
          },
          data,
        })
      : await prisma.contact.create({
          data,
        });

    return NextResponse.json({
      success: true,
      contact,
    });
  } catch (error) {
    console.error("Contact PUT error:", error);

    return NextResponse.json(
      {
        message: "Unable to save contact information.",
      },
      {
        status: 500,
      },
    );
  }
}
