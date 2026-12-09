import type { Request, Response } from "express";
import prisma from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { ProductCondition } from "../generated/prisma/enums.js";
import { currentUser } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";
import { removeStoredImages, uploadProductImages } from "../services/product-images.js";
import type { UploadedImage } from "../services/product-images.js";

const productDetails = {
  category: true,
  seller: { select: { id: true, name: true } },
  images: true,
} satisfies Prisma.ProductInclude;

const productSorts = new Map<string, Prisma.ProductOrderByWithRelationInput>([
  ["newest", { createdAt: "desc" }],
  ["oldest", { createdAt: "asc" }],
  ["low-high", { price: "asc" }],
  ["high-low", { price: "desc" }],
]);

function positiveInteger(value: unknown, label: string) {
  const numeric = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof numeric !== "number" || !Number.isSafeInteger(numeric) || numeric < 1 || numeric > 2147483647) {
    throw new ApiError(400, label + " must be a positive whole number.");
  }
  return numeric;
}

function priceFrom(value: unknown) {
  const price = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(price)) {
    throw new ApiError(400, "Enter a price with up to eight digits and two decimal places.");
  }
  return price;
}

function textFrom(value: unknown, label: string, max: number, required = false) {
  const text = typeof value === "string" ? value.trim() : "";
  if ((required && !text) || text.length > max || (value != null && typeof value !== "string") || text.includes("\0")) {
    throw new ApiError(400, label + " must be " + (required ? "1 to " : "at most ") + max + " characters.");
  }
  return text || null;
}

function conditionFrom(value: unknown) {
  if (typeof value !== "string" || !Object.hasOwn(ProductCondition, value)) {
    throw new ApiError(400, "Choose a valid product condition.");
  }
  return value as ProductCondition;
}

function listingFields(body: Record<string, unknown>, create: boolean) {
  const data: { title?: string; description?: string | null; location?: string | null; price?: string; condition?: ProductCondition; categoryId?: number } = {};
  if (create || body.title !== undefined) data.title = textFrom(body.title, "Title", 120, true)!;
  if (body.description !== undefined) data.description = textFrom(body.description, "Description", 4000);
  if (body.location !== undefined) data.location = textFrom(body.location, "Location", 120);
  if (create || body.price !== undefined) {
    data.price = priceFrom(body.price);
    if (Number(data.price) <= 0) throw new ApiError(400, "Price must be greater than zero.");
  }
  if (create || body.condition !== undefined) data.condition = conditionFrom(body.condition);
  if (create || body.categoryId !== undefined) data.categoryId = positiveInteger(body.categoryId, "Category");
  return data;
}

async function validateCategory(db: Prisma.TransactionClient, id?: number) {
  if (id !== undefined && !(await db.category.findUnique({ where: { id }, select: { id: true } }))) {
    throw new ApiError(400, "Choose an existing category.");
  }
}

function listingId(req: Request) {
  if (typeof req.params.id !== "string") throw new ApiError(400, "Invalid listing ID.");
  return req.params.id;
}

function managedListing(req: Request): Prisma.ProductWhereInput {
  const user = currentUser(req);
  return { id: listingId(req), status: { not: "INACTIVE" }, ...(user.role === "ADMIN" ? {} : { sellerId: user.id }) };
}

function removalIds(value: unknown) {
  if (value === undefined) return [];
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      throw new ApiError(400, "Invalid images to remove.");
    }
  }
  if (!Array.isArray(value) || value.length > 5 || value.some((id) => typeof id !== "string" || !id || id.length > 80)) {
    throw new ApiError(400, "Invalid images to remove.");
  }
  return [...new Set<string>(value)];
}

function imagesToRemove<T extends { id: string }>(images: T[], ids: string[], additions: number) {
  const removed = images.filter((image) => ids.includes(image.id));
  if (removed.length !== ids.length) throw new ApiError(400, "Only images from this listing can be removed.");
  if (images.length - removed.length + additions > 5) throw new ApiError(400, "A listing can have up to five images.");
  return removed;
}

export async function getProducts(req: Request, res: Response) {
  const { categoryId, category, search, condition, minPrice, maxPrice, sort } = req.query;
  const page = req.query.page === undefined ? 1 : positiveInteger(req.query.page, "Page");
  const limit = req.query.limit === undefined ? 12 : Math.min(50, positiveInteger(req.query.limit, "Page size"));
  const order = sort === undefined ? productSorts.get("newest") : typeof sort === "string" ? productSorts.get(sort) : undefined;
  if (!order) throw new ApiError(400, "Choose a valid product sort order.");

  const min = minPrice === undefined ? undefined : priceFrom(minPrice);
  const max = maxPrice === undefined ? undefined : priceFrom(maxPrice);
  if (min !== undefined && max !== undefined && Number(min) > Number(max)) {
    throw new ApiError(400, "Minimum price must be less than or equal to maximum price.");
  }
  const query = textFrom(search, "Search", 120);
  const slug = textFrom(category, "Category", 120);
  const where: Prisma.ProductWhereInput = {
    status: "AVAILABLE",
    categoryId: categoryId === undefined ? undefined : positiveInteger(categoryId, "Category"),
    category: slug ? { slug } : undefined,
    condition: condition === undefined ? undefined : conditionFrom(condition),
    price: min !== undefined || max !== undefined ? { gte: min, lte: max } : undefined,
    ...(query ? { OR: [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
    ] } : {}),
  };

  const skip = (page - 1) * limit;
  const { products, total } = await prisma.$transaction(async (tx) => {
    const total = await tx.product.count({ where });
    const products = skip < total
      ? await tx.product.findMany({ where, include: productDetails, skip, take: limit, orderBy: [order, { id: "asc" }] })
      : [];
    return { products, total };
  }, { isolationLevel: "RepeatableRead" });
  res.json({ success: true, data: products, page, limit, total, totalPages: Math.ceil(total / limit) });
}

export async function getProductById(req: Request, res: Response) {
  const product = await prisma.product.findFirst({
    where: { id: listingId(req), status: { not: "INACTIVE" } },
    include: productDetails,
  });
  if (!product) throw new ApiError(404, "Product not found.");
  res.json({ success: true, data: product });
}

export async function getMyListings(req: Request, res: Response) {
  const listings = await prisma.product.findMany({
    where: { sellerId: currentUser(req).id, status: { not: "INACTIVE" } },
    include: productDetails,
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: listings });
}

export async function getManagedListing(req: Request, res: Response) {
  const product = await prisma.product.findFirst({ where: managedListing(req), include: productDetails });
  if (!product) throw new ApiError(404, "Listing not found or you do not manage it.");
  res.json({ success: true, data: product });
}

export async function createProduct(req: Request, res: Response) {
  const files = Array.isArray(req.files) ? req.files : [];
  const sellerId = currentUser(req).id;
  const { title, description, location, price, condition, categoryId } = listingFields(req.body ?? {}, true);
  await validateCategory(prisma, categoryId);
  const uploaded = await uploadProductImages(files);
  let product;
  try {
    product = await prisma.product.create({
      data: {
        title: title!, description, location, price: price!, condition: condition!, categoryId: categoryId!, sellerId,
        images: { create: uploaded },
      },
      include: productDetails,
    });
  } catch (error) {
    await removeStoredImages(uploaded);
    throw error;
  }
  res.status(201).json({ success: true, data: product });
}

export async function updateProduct(req: Request, res: Response) {
  const files = Array.isArray(req.files) ? req.files : [];
  const where = managedListing(req);
  const id = listingId(req);
  const body = req.body ?? {};
  const data = listingFields(body, false);
  const removeIds = removalIds(body.removeImageIds);
  let uploaded: UploadedImage[] = [];
  if (files.length) {
    // Validate before making remote calls. Recheck under the database lock before saving.
    const listing = await prisma.product.findFirst({ where, select: { status: true, images: { select: { id: true } } } });
    if (!listing) throw new ApiError(404, "Listing not found or you do not manage it.");
    if (listing.status !== "AVAILABLE") throw new ApiError(409, "Sold listings cannot be edited.");
    imagesToRemove(listing.images, removeIds, files.length);
    await validateCategory(prisma, data.categoryId);
    uploaded = await uploadProductImages(files);
  }
  let removedImages;
  let product;
  try {
    ({ product, removedImages } = await prisma.$transaction(async (tx) => {
      // Lock the available listing before changing fields or counting retained images.
      const lock = await tx.product.updateMany({ where: { ...where, status: "AVAILABLE" }, data: { updatedAt: new Date() } });
      if (!lock.count) {
        const listing = await tx.product.findFirst({ where, select: { id: true } });
        if (!listing) throw new ApiError(404, "Listing not found or you do not manage it.");
        throw new ApiError(409, "Sold listings cannot be edited.");
      }
      await validateCategory(tx, data.categoryId);
      const images = await tx.productImage.findMany({ where: { productId: id } });
      const removed = imagesToRemove(images, removeIds, uploaded.length);

      const updated = await tx.product.update({
        where: { id },
        data: {
          ...data,
          images: {
            deleteMany: { id: { in: removeIds } },
            create: uploaded,
          },
        },
        include: productDetails,
      });
      return { product: updated, removedImages: removed };
    }));
  } catch (error) {
    await removeStoredImages(uploaded);
    throw error;
  }
  await removeStoredImages(removedImages);
  res.json({ success: true, data: product });
}

export async function deleteProduct(req: Request, res: Response) {
  const where = managedListing(req);
  const id = listingId(req);
  const removedImages = await prisma.$transaction(async (tx) => {
    const archived = await tx.product.updateMany({ where: { ...where, status: "AVAILABLE" }, data: { status: "INACTIVE" } });
    if (!archived.count) {
      const listing = await tx.product.findFirst({ where, select: { id: true } });
      if (!listing) throw new ApiError(404, "Listing not found or you do not manage it.");
      throw new ApiError(409, "Sold listings cannot be deleted.");
    }
    const orders = await tx.orderItem.count({ where: { productId: id } });
    if (orders) {
      // Preserve historical order references while removing the archived listing's cloud images.
      const where = { productId: id, publicId: { not: null } };
      const cloudImages = await tx.productImage.findMany({ where });
      await tx.productImage.deleteMany({ where });
      return cloudImages;
    }

    const deleted = await tx.product.delete({ where: { id }, include: { images: true } });
    return deleted.images;
  });
  await removeStoredImages(removedImages);
  res.status(204).end();
}
