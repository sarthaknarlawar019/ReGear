import type { ErrorRequestHandler } from "express";
import { MulterError } from "multer";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Each image must be 5 MB or smaller."
      : "Upload up to five files using the images field.";
    res.status(400).json({ success: false, message });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.status).json({ success: false, message: error.message });
    return;
  }

  if (error?.type === "entity.parse.failed" || error?.type === "entity.too.large") {
    res.status(error.status).json({ success: false, message: "Invalid request body." });
    return;
  }

  console.error("Request failed:", error);
  res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
};
