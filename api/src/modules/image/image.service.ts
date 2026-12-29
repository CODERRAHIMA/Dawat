export async function uploadToImgBB(
  file: Express.Multer.File,
): Promise<string> {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error("IMGBB_API_KEY is not configured.");
  }

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(file.buffer)], {
    type: file.mimetype,
  });
  formData.append("image", blob, file.originalname);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success || !result.data?.url) {
    throw new Error(
      result.error?.message || "Failed to upload image to ImgBB.",
    );
  }

  return result.data.url as string;
}
