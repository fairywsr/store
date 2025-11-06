import { Router } from "express";
import {
  forgetPassword,
  getUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  updatePassword,
  updateProfile,
} from "../controllers/authController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const userRouter = Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/me", isAuthenticated, getUser);
userRouter.get("/logout", isAuthenticated, logoutUser);
userRouter.post("/password/forget", forgetPassword);
userRouter.put("/password-reset/:token", resetPassword);
userRouter.put("/password-update", isAuthenticated, updatePassword);
userRouter.put("/update-profile", isAuthenticated, updateProfile);

export default userRouter;
