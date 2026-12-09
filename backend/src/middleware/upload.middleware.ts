import multer from "multer";
import { ApiError } from "./errors.js";
import { productImageTypes } from "../services/product-images.js";

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, callback) => {
    if (productImageTypes.includes(file.mimetype)) callback(null, true);
    else callback(new ApiError(400, "Only JPG, PNG and WEBP images are allowed."));
  },
  limits: { files: 5, fields: 12, fileSize: 5 * 1024 * 1024, fieldSize: 16 * 1024 },
});

export default upload;
