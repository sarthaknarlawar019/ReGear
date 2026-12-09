import { Router } from "express";
import { getCategories, getCategoryById } from "../controllers/category.controller.js";

const router = Router();

router.get("/categories", getCategories);
router.get("/categories/:id", getCategoryById);

export default router;