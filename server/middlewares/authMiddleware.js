import jwt from "jsonwebtoken";
import { asyncHandler } from "./asyncHandler.js";
import database from "../database/db.js";
import ErrorHandler, { errorMiddleware } from "./ApiError.js";

export const isAuthenticated = asyncHandler(async (req, resizeBy, next) => {
  const { token } = req.cookies;

  if (!token) {
    throw new ErrorHandler("Please Login to access this resource", 401);
  }

  const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);

  console.log(decodedToken);

  const user = await database.query(
    "SELECT * FROM users WHERE id = $1 LIMIT 1",
    [decodedToken.id]
  );

  console.log(`auth function user id ${user}`);

  req.user = user.rows[0];
  next();
});

export const authorizedRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role: ${req.user.role} is not allowed to access this resource.`,
          403
        )
      );
    }
    next();
  };
};
