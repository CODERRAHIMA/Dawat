const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!API_URL) {
    throw new Error("API URL is missing.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("Image size must be 5MB or less.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result.success || !result.url) {
    throw new Error(result.message || "Image upload failed.");
  }

  return result.url as string;
}
