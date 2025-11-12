import { Router } from "express";
import {
  allOrders,
  deleteOrder,
  fetchMyOrders,
  fetchSingleOrder,
  placeNewOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";
import {
  authorizedRoles,
  isAuthenticated,
} from "../middlewares/authMiddleware.js";

const orderRouter = Router();

orderRouter.post("/new", isAuthenticated, placeNewOrder);
orderRouter.get("/orders/me", isAuthenticated, fetchMyOrders);
orderRouter.get("/:orderId", isAuthenticated, fetchSingleOrder);
orderRouter.get(
  "/admin/all-orders",
  isAuthenticated,
  authorizedRoles("Admin"),
  allOrders
);
orderRouter.put(
  "/admin/update/:orderId",
  isAuthenticated,
  authorizedRoles("Admin"),
  updateOrderStatus
);
orderRouter.delete(
  "/admin/delete/:orderId",
  isAuthenticated,
  authorizedRoles("Admin"),
  deleteOrder
);
export default orderRouter;
