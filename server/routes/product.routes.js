import { Router } from "express";
import {
  authorizedRoles,
  isAuthenticated,
} from "../middlewares/authMiddleware.js";
import {
  createProduct,
  deleteProduct,
  deleteReview,
  fetchAIFilteredProducts,
  fetchAllProducts,
  fetchSingleProduct,
  postProductReview,
  updateProduct,
} from "../controllers/productController.js";

const productRouter = Router();

productRouter.post(
  "/admin/create",
  isAuthenticated,
  authorizedRoles("Admin"),
  createProduct,
);
productRouter.get("/", fetchAllProducts);
productRouter.put(
  "/admin/product-update/:productId",
  isAuthenticated,
  authorizedRoles("Admin"),
  updateProduct,
);
productRouter.delete(
  "/admin/product-delete/:productId",
  isAuthenticated,
  authorizedRoles("Admin"),
  deleteProduct,
);
productRouter.get("/singleproduct/:productId", fetchSingleProduct);
productRouter.put(
  "/post-new-review/:productId",
  isAuthenticated,
  postProductReview,
);
productRouter.delete(
  "/delete-review/:productId",
  isAuthenticated,
  deleteReview,
);

productRouter.post("/ai-search", isAuthenticated, fetchAIFilteredProducts);
export default productRouter;
// 11: 13
