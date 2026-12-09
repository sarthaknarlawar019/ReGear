import { Router } from "express";
import upload from "../middleware/upload.middleware.js";
import { readSession, requireRoles } from "../middleware/auth.js";
import {
  getProducts,
  getProductById,
  getMyListings,
  getManagedListing,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";

const router = Router();

router.get("/products", getProducts);
const managers = requireRoles("SELLER", "ADMIN");
router.get("/products/mine", readSession, managers, getMyListings);
router.get("/products/:id/manage", readSession, managers, getManagedListing);
router.get("/products/:id", getProductById);
router.post("/products", readSession, managers, upload.array("images", 5), createProduct);
router.put("/products/:id", readSession, managers, upload.array("images", 5), updateProduct);
router.delete("/products/:id", readSession, managers, deleteProduct);

export default router;
