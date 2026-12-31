import { NextResponse } from "next/server";
import { validateImageFile } from "@/lib/image";

const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

type ImgBBResponse = {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Image upload service is not configured. Please add IMGBB_API_KEY to the environment.",
        },
        { status: 500 },
      );
    }

    let incoming: FormData;

    try {
      incoming = await request.formData();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid image upload request." },
        { status: 400 },
      );
    }

    const file = incoming.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please choose an image file." },
        { status: 400 },
      );
    }

    try {
      validateImageFile(file);
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          message:
            error instanceof Error ? error.message : "Invalid image file.",
        },
        { status: 400 },
      );
    }

    const imgbbForm = new FormData();
    imgbbForm.append("key", apiKey);
    imgbbForm.append("image", file, file.name || "avatar.jpg");

    let upstream: Response;

    try {
      upstream = await fetch(IMGBB_UPLOAD_URL, {
        method: "POST",
        body: imgbbForm,
        cache: "no-store",
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to reach the image upload service. Please try again.",
        },
        { status: 502 },
      );
    }

    let result: ImgBBResponse | null = null;

    try {
      result = (await upstream.json()) as ImgBBResponse;
    } catch {
      result = null;
    }

    const url = result?.data?.url;

    if (!upstream.ok || !result?.success || !url) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error?.message ||
            "Image upload failed. Please try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        url,
        displayUrl: result.data?.display_url ?? url,
      },
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while uploading the image. Please try again.",
      },
      { status: 500 },
    );
  }
}
