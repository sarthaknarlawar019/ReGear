import { Router } from "express";
import { readSession, requireRoles } from "../middleware/auth.js";

import {
  createOrder,
  getBuyerOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from "../controllers/order.controller.js";

const router = Router();

router.post("/orders", readSession, requireRoles("BUYER", "SELLER"), createOrder);
router.get("/orders", readSession, requireRoles(), getBuyerOrders);
router.get("/orders/buyer/:buyerId", readSession, requireRoles(), getBuyerOrders);
router.get("/orders/:id", readSession, requireRoles(), getOrderById);
router.put("/orders/:id/status", readSession, requireRoles("SELLER", "ADMIN"), updateOrderStatus);
router.put("/orders/:id/cancel", readSession, requireRoles(), cancelOrder);

export default router;
