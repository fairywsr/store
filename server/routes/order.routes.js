import { Router } from "express";
import {
  fetchMyOrders,
  fetchSingleOrder,
  placeNewOrder,
} from "../controllers/orderController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const orderRouter = Router();

orderRouter.post("/new", isAuthenticated, placeNewOrder);
orderRouter.get("/my-orders", isAuthenticated, fetchMyOrders);
orderRouter.get("/:orderId", isAuthenticated, fetchSingleOrder);
export default orderRouter;
