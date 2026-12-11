import { put } from "@vercel/blob";

export async function getImageUrl(image: File | undefined, groupId: string) {
  if (!image) return null;

  const extension =
    image.type === "image/jpeg" ? "jpg" : image.type.split("/")[1];
  const blob = await put(
    `receipts/${groupId}/${crypto.randomUUID()}.${extension}`,
    image,
    {
      access: "public",
      contentType: image.type,
    },
  );

  return blob.url;
}
