import { Router } from "express";
import {
  dashboardStats,
  deleteUsers,
  getAllUsers,
} from "../controllers/adminController.js";
import {
  authorizedRoles,
  isAuthenticated,
} from "../middlewares/authMiddleware.js";
const adminRouter = Router();

adminRouter.get(
  "/allusers",
  isAuthenticated,
  authorizedRoles("Admin"),
  getAllUsers
);
adminRouter.delete(
  "/delete-user/:id",
  isAuthenticated,
  authorizedRoles("Admin"),
  deleteUsers
);
adminRouter.get(
  "/dashboard-stats",
  isAuthenticated,
  authorizedRoles("Admin"),
  dashboardStats
);
export default adminRouter;
