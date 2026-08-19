import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const profile = await prisma.profile.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    return NextResponse.json({
      profile,
    });
  } catch (error) {
    console.error("Profile GET error:", error);

    return NextResponse.json(
      { message: "Unable to load profile." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const data = {
      fullName: String(body.fullName || "").trim(),
      professionalTitle: body.professionalTitle?.trim() || null,
      heroHeadline: body.heroHeadline?.trim() || null,
      shortBio: body.shortBio?.trim() || null,
      longBio: body.longBio?.trim() || null,
      email: body.email?.trim() || null,
      phone: body.phone?.trim() || null,
      location: body.location?.trim() || null,
      profileImage: body.profileImage?.trim() || null,
      resumeUrl: body.resumeUrl?.trim() || null,
    };

    if (!data.fullName) {
      return NextResponse.json(
        { message: "Full name is required." },
        { status: 400 },
      );
    }

    const existingProfile = await prisma.profile.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    const profile = existingProfile
      ? await prisma.profile.update({
          where: {
            id: existingProfile.id,
          },
          data,
        })
      : await prisma.profile.create({
          data,
        });

    return NextResponse.json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Profile PUT error:", error);

    return NextResponse.json(
      { message: "Unable to save profile." },
      { status: 500 },
    );
  }
}
