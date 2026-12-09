import type { Request, Response } from "express";
import prisma from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import type { OrderStatus } from "../generated/prisma/enums.js";
import { currentUser } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";

const orderDetails = {
  buyer: { select: { id: true, name: true } },
  items: { include: { product: { include: { images: true, category: true } } } },
} satisfies Prisma.OrderInclude;

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "SHIPPED",
  SHIPPED: "DELIVERED",
};

function salesFor(sellerId: string): Prisma.OrderWhereInput {
  return { items: { some: {}, every: { product: { sellerId } } } };
}

function orderId(req: Request) {
  if (typeof req.params.id !== "string") throw new ApiError(400, "Invalid order ID.");
  return req.params.id;
}

export async function createOrder(req: Request, res: Response) {
  const { id: buyerId } = currentUser(req);
  const { productId, quantity = 1 } = req.body ?? {};
  if (typeof productId !== "string" || !productId || productId.length > 100 || quantity !== 1) {
    throw new ApiError(400, "An order must contain one marketplace item.");
  }

  const order = await prisma.$transaction(async (tx) => {
    // Claim the listing first so concurrent purchases cannot create duplicate orders.
    const claim = await tx.product.updateMany({
      where: { id: productId, status: "AVAILABLE", sellerId: { not: buyerId } },
      data: { status: "SOLD" },
    });
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product || product.status === "INACTIVE") throw new ApiError(404, "Product not found.");
    if (product.sellerId === buyerId) throw new ApiError(400, "You cannot purchase your own product.");
    if (!claim.count) throw new ApiError(409, "This product is no longer available.");

    return tx.order.create({
      data: {
        buyerId,
        totalAmount: product.price,
        items: { create: { productId, price: product.price, quantity: 1 } },
      },
      include: orderDetails,
    });
  });

  res.status(201).json({ success: true, data: order });
}

export async function getBuyerOrders(req: Request, res: Response) {
  const user = currentUser(req);
  const buyerId = req.params.buyerId;
  const scope = req.query.scope;
  let where: Prisma.OrderWhereInput = { buyerId: user.id };
  if (buyerId !== undefined) {
    if (typeof buyerId !== "string" || (buyerId !== user.id && user.role !== "ADMIN")) {
      throw new ApiError(403, "You cannot view another buyer's orders.");
    }
    where = { buyerId };
  } else if (scope === "sales" && user.role === "SELLER") {
    where = salesFor(user.id);
  } else if (scope === "all" && user.role === "ADMIN") {
    where = {};
  } else if (scope !== undefined) {
    throw new ApiError(403, "You cannot view those orders.");
  }

  const orders = await prisma.order.findMany({ where, include: orderDetails, orderBy: [{ createdAt: "desc" }, { id: "asc" }] });
  res.json({ success: true, data: orders });
}

export async function getOrderById(req: Request, res: Response) {
  const user = currentUser(req);
  const id = orderId(req);
  const where: Prisma.OrderWhereInput = user.role === "ADMIN" ? { id } : {
    id,
    OR: [{ buyerId: user.id }, ...(user.role === "SELLER" ? [salesFor(user.id)] : [])],
  };
  const order = await prisma.order.findFirst({ where, include: orderDetails });
  if (!order) throw new ApiError(404, "Order not found.");
  res.json({ success: true, data: order });
}

export async function updateOrderStatus(req: Request, res: Response) {
  const user = currentUser(req);
  const id = orderId(req);
  const status = req.body?.status;
  if (status !== "CONFIRMED" && status !== "SHIPPED" && status !== "DELIVERED") {
    throw new ApiError(400, "Choose a valid fulfillment status.");
  }

  const where = { id, ...(user.role === "ADMIN" ? {} : salesFor(user.id)) };
  const order = await prisma.order.findFirst({ where, select: { status: true } });
  if (!order) throw new ApiError(404, "Order not found.");
  if (nextStatus[order.status] !== status) throw new ApiError(409, "This order cannot move to that status.");

  const updated = await prisma.order.updateMany({ where: { ...where, status: order.status }, data: { status } });
  if (!updated.count) throw new ApiError(409, "Order status changed. Refresh and try again.");
  res.json({ success: true, data: { id, status } });
}

export async function cancelOrder(req: Request, res: Response) {
  const user = currentUser(req);
  const id = orderId(req);
  const where = { id, ...(user.role === "ADMIN" ? {} : { buyerId: user.id }) };
  await prisma.$transaction(async (tx) => {
    const cancelled = await tx.order.updateMany({ where: { ...where, status: "PENDING" }, data: { status: "CANCELLED" } });
    if (!cancelled.count) {
      if (!(await tx.order.findFirst({ where, select: { id: true } }))) throw new ApiError(404, "Order not found.");
      throw new ApiError(409, "Only pending orders can be cancelled.");
    }

    const items = await tx.orderItem.findMany({ where: { orderId: id }, select: { productId: true } });
    const productIds = items.map((item) => item.productId);
    // Serialize releases if older data contains more than one order for a listing.
    await tx.product.updateMany({ where: { id: { in: productIds }, status: "SOLD" }, data: { updatedAt: new Date() } });
    await tx.product.updateMany({
      where: {
        id: { in: productIds },
        status: "SOLD",
        orderItems: { none: { order: { status: { not: "CANCELLED" } } } },
      },
      data: { status: "AVAILABLE" },
    });
  });
  res.json({ success: true, data: { id, status: "CANCELLED" } });
}
