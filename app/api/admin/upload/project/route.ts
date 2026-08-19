import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          message: "No image file provided.",
        },
        {
          status: 400,
        },
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          message: "Only JPG, PNG and WEBP images are allowed.",
        },
        {
          status: 400,
        },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          message: "Image must be smaller than 5 MB.",
        },
        {
          status: 400,
        },
      );
    }

    const extension =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";

    const filename = `${Date.now()}-${crypto
      .randomBytes(6)
      .toString("hex")}.${extension}`;

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads",
      "projects",
    );

    await fs.mkdir(uploadDirectory, {
      recursive: true,
    });

    const bytes = await file.arrayBuffer();

    const buffer = Buffer.from(bytes);

    await fs.writeFile(path.join(uploadDirectory, filename), buffer);

    const imageUrl = `/uploads/projects/${filename}`;

    return NextResponse.json({
      success: true,
      imageUrl,
    });
  } catch (error) {
    console.error("Project upload error:", error);

    return NextResponse.json(
      {
        message: "Unable to upload image.",
      },
      {
        status: 500,
      },
    );
  }
}
