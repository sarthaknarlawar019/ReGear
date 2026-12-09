import "dotenv/config";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "../middleware/errors.js";

export const productImageTypes = ["image/jpeg", "image/png", "image/webp"];
type StoredImage = { imageUrl: string; publicId: string | null };
export type UploadedImage = { imageUrl: string; publicId: string };

function configureCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud_name || !api_key || !api_secret) throw new ApiError(503, "Product image storage is unavailable.");
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
}

function validateImage({ buffer, mimetype }: Express.Multer.File) {
  const valid =
    (mimetype === "image/jpeg" && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) ||
    (mimetype === "image/png" && buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) ||
    (mimetype === "image/webp" && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP");
  if (!valid) throw new ApiError(400, "One of the files is not a valid JPG, PNG or WEBP image.");
}

function uploadImage(buffer: Buffer, publicId: string) {
  return new Promise<UploadedImage>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      public_id: publicId,
      resource_type: "image",
      overwrite: false,
      timeout: 20_000,
    }, (error, result) => {
      if (error || !result?.secure_url || !result.public_id) {
        reject(error ?? new Error("Cloudinary omitted the image URL or public ID."));
      } else {
        resolve({ imageUrl: result.secure_url, publicId: result.public_id });
      }
    });
    stream.once("error", reject);
    stream.end(buffer);
  });
}

export async function uploadProductImages(files: Express.Multer.File[]) {
  if (!files.length) return [];
  files.forEach(validateImage);
  configureCloudinary();

  const publicIds = files.map(() => `regear/products/${randomUUID()}`);
  const results = await Promise.allSettled(files.map((file, index) => uploadImage(file.buffer, publicIds[index])));
  const uploaded = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  if (uploaded.length !== files.length) {
    // Use the requested ID for ambiguous failures where Cloudinary may have stored the file.
    await Promise.all(results.map((result, index) => removeCloudinaryImage(result.status === "fulfilled" ? result.value.publicId : publicIds[index])));
    throw new ApiError(502, "Could not upload product images. Please try again.");
  }
  return uploaded;
}

async function removeCloudinaryImage(publicId: string) {
  const options = { resource_type: "image" as const, invalidate: true, timeout: 5_000 };
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      configureCloudinary();
      const { result } = await cloudinary.uploader.destroy(publicId, options);
      if (result === "ok" || result === "not found") return;
    } catch (error) {
      if (error instanceof ApiError) break;
    }
    if (attempt < 2) await delay(250 * (attempt + 1));
  }
  console.error("Cloudinary image cleanup failed for public ID:", publicId);
}

export async function removeStoredImages(images: StoredImage[]) {
  await Promise.all(images.map(async ({ imageUrl, publicId }) => {
    if (publicId) return removeCloudinaryImage(publicId);

    const match = /^\/uploads\/products\/([a-f0-9-]{36}\.(?:jpg|png|webp))$/.exec(imageUrl);
    if (!match) return;
    try {
      await unlink(path.join(process.cwd(), "uploads", "products", match[1]));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("Could not remove local product image:", error);
    }
  }));
}
