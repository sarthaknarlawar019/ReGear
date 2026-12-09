import express from "express";
import cors from "cors";
import healthRoutes from "./routes/health.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { ApiError, errorHandler } from "./middleware/errors.js";
import path from "path";

const app = express();
const trustedProxy = process.env.TRUST_PROXY;
if (trustedProxy) app.set("trust proxy", trustedProxy);

const origins = (process.env.FRONTEND_ORIGIN ?? "http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173")
  .split(",").map((origin) => origin.trim());

app.use(cors({
  origin: origins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
}));
app.use((req, _res, next) => {
  const origin = req.get("origin");
  if (origin && !["GET", "HEAD", "OPTIONS"].includes(req.method) && !origins.includes(origin)) {
    throw new ApiError(403, "Request origin is not allowed.");
  }
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads"), {
  setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
}));

app.use("/api", healthRoutes);
app.use("/api", authRoutes);
app.use("/api", categoryRoutes);
app.use("/api", productRoutes);
app.use("/api", orderRoutes);
app.use("/api", (_req, _res, next) => next(new ApiError(404, "Endpoint not found.")));
app.use(errorHandler);

export default app;
