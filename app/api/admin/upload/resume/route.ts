import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing.");
}

if (!supabaseServiceKey) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const BUCKET_NAME = "portfolio-images";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          message: "Please choose a resume file.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Resume should be PDF.
     */
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        {
          message: "Only PDF resume files are allowed.",
        },
        {
          status: 400,
        },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          message: "Resume must be smaller than 10 MB.",
        },
        {
          status: 400,
        },
      );
    }

    const fileName = `resume/resume-${Date.now()}-${crypto.randomUUID()}.pdf`;

    const arrayBuffer = await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, buffer, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Resume upload error:", uploadError);

      return NextResponse.json(
        {
          message: uploadError.message || "Unable to upload resume.",
        },
        {
          status: 500,
        },
      );
    }

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

    return NextResponse.json({
      success: true,
      resumeUrl: data.publicUrl,
      path: fileName,
    });
  } catch (error) {
    console.error("Resume upload error:", error);

    return NextResponse.json(
      {
        message: "Unable to upload resume.",
      },
      {
        status: 500,
      },
    );
  }
}
