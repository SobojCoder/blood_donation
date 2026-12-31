export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ACCEPTED_IMAGE_ACCEPT = [
  ...ACCEPTED_IMAGE_TYPES,
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
].join(",");

const AVATAR_MAX_DIMENSION = 512;

export type UploadedImage = {
  url: string;
  displayUrl: string;
};

type ImageUploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    url?: string;
    displayUrl?: string;
  };
};

/**
 * Shared image validation used by both the browser upload helper and the
 * server-side ImgBB upload route.
 */
export function validateImageFile(file: {
  type: string;
  size: number;
}): void {
  const type = file.type.toLowerCase();

  if (
    !type ||
    !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type)
  ) {
    throw new Error("Please choose a JPG, PNG, WEBP or GIF image.");
  }

  if (file.size === 0) {
    throw new Error("The selected image is empty. Please choose another file.");
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(`Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB.`);
  }
}

export function createImagePreview(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeImagePreview(url: string | null | undefined): void {
  if (url?.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Resizes the image in the browser before uploading so avatars stay small
 * (and comfortably under serverless request body limits).
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);

    try {
      const scale = Math.min(
        1,
        AVATAR_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
      );
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(bitmap, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85),
      );

      if (!blob) return file;

      const baseName =
        (file.name || "avatar").replace(/\.[^.]+$/, "").trim() || "avatar";

      return new File([blob], `${baseName}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
}

/**
 * Reusable upload helper for every image upload in the app. Files are sent to
 * the Next.js route handler which uploads them to ImgBB server-side, keeping
 * the ImgBB API key private, and returns the hosted image URL.
 */
export async function uploadImageToImgBB(file: File): Promise<UploadedImage> {
  validateImageFile(file);

  const preparedFile = await prepareImageForUpload(file);
  const formData = new FormData();
  formData.append("image", preparedFile);

  let response: Response;

  try {
    response = await fetch("/api/upload/image", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error(
      "Unable to reach the image upload server. Please check your connection and try again.",
    );
  }

  let payload: ImageUploadResponse | null = null;

  try {
    payload = (await response.json()) as ImageUploadResponse;
  } catch {
    payload = null;
  }

  const url = payload?.data?.url;

  if (!response.ok || !payload?.success || !url) {
    throw new Error(
      payload?.message || "Image upload failed. Please try again.",
    );
  }

  return {
    url,
    displayUrl: payload.data?.displayUrl ?? url,
  };
}
