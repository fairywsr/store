import database from "../database/db.js";
import ErrorHandler from "../middlewares/ApiError.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import bcrypt from "bcrypt";
import { sendToken } from "../utils/jwtToken.js";
import { generateResetPasswordToken } from "../utils/resetPasswordToken.js";
import { passwordreset } from "../utils/emailTemplates.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !password || !email) {
    throw new ErrorHandler("All fields are required", 400);
  }

  if (password.length < 8 || password.length > 16) {
    throw new ErrorHandler("password must be 8 and 16 characters.", 400);
  }

  const userAlreadyExist = await database.query(
    `
        SELECT * FROM users WHERE email = $1`,
    [email],
  );

  if (userAlreadyExist.rows.length > 0) {
    throw new ErrorHandler("User already exist", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  //   way 1 -------- safe
  const user = await database.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [name, email, hashedPassword],
  );

  //   way 2 -------- unSafe
  //   const user = await database.query(
  //     `INSERT INTO users (name, email, password) VALUES (${name}, ${email}, ${password}) RETURNING *`,
  //     [name, email, hashedPassword]
  //   );

  // example of hacker injecting querry from frontend
  // '); DROP TABLE sers; --

  sendToken(user.rows[0], 201, "User registered Successfully", res);
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ErrorHandler("Please provide email & password", 400);
  }

  const user = await database.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);

  if (user.rows.length === 0) {
    throw new ErrorHandler("User not found", 404);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.rows[0].password);

  if (!isPasswordMatch) {
    throw new ErrorHandler("Invalid email or password", 401);
  }

  sendToken(user.rows[0], 200, "User loggIn succesfully", res);
});

export const getUser = asyncHandler(async (req, res) => {
  const { user } = req;
  res.status(200).json({
    success: true,
    user,
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  res
    .status(200)
    .cookie("token", "", {
      expires: new Date(Date.now()),
      httpOnly: true,
      secure: true,
      sameSite: "None",
    })

    .json({
      success: true,
      message: "User LoggOut Successfully",
    });
});

export const forgetPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { frontendUrl } = req.query;

  let userResut = await database.query(`SELECT * FROm users WHERE email = $1`, [
    email,
  ]);

  if (userResut.rows.length === 0) {
    throw new ErrorHandler("User not found with this email", 404);
  }

  const user = userResut.rows[0];
  const { hashedToken, resetPasswordExpireTime, resetToken } =
    generateResetPasswordToken();

  await database.query(
    `
    UPDATE users SET reset_password_token = $1, reset_password_expire = to_timestamp($2) WHERE email = $3
    `,
    [hashedToken, resetPasswordExpireTime / 1000, email],
  );

  const resetPasswordUrl = `${frontendUrl}/password-reset/${resetToken}`;

  const message = passwordreset(resetPasswordUrl);

  try {
    await sendEmail({
      email: user.email,
      subject: "My Store Password Recovery",
      message,
    });
    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully.`,
    });
  } catch (error) {
    await database.query(
      `UPDATE users SET reset_password_token = NULL,
       reset_password_expire = NULL WHERE email = $1`,
      [email],
    );

    throw new ErrorHandler("Email could not be sent", 500);
  }
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await database.query(
    `
     SELECT * FROM users WHERE reset_password_token = $1 AND reset_password_expire > now() 
    `,
    [resetPasswordToken],
  );

  if (user.rows.length === 0) {
    throw new ErrorHandler("Invalid or expired reset token", 400);
  }

  if (
    req.body.password?.length < 8 ||
    req.body.password?.length > 16 ||
    req.body.confirmPassword?.length < 8 ||
    req.body.confirmPassword?.length > 16
  ) {
    throw new ErrorHandler("password must be 8 and 16 characters.", 400);
  }

  const hashedPassword = await bcrypt.hash(req.body.password, 10);

  const updateUser = await database.query(
    `UPDATE users SET password = $1, reset_password_token = NULL,  reset_password_expire = NULL WHERE id = $2 RETURNING *`,
    [hashedPassword, user.rows[0].id],
  );

  sendToken(updateUser.rows[0], 200, "Password reset successfully", res);
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  if (!currentPassword || !newPassword || !confirmNewPassword) {
    throw new ErrorHandler("All fields are required", 400);
  }

  const isPasswordMatch = await bcrypt.compare(
    currentPassword,
    req.user.password,
  );

  if (!isPasswordMatch) {
    throw new ErrorHandler("Current Password is Incorrect", 401);
  }

  if (newPassword !== confirmNewPassword) {
    throw new ErrorHandler("new Passwords do not match", 400);
  }

  if (
    req.body.newPassword.length < 8 ||
    req.body.newPassword.length > 16 ||
    req.body.confirmNewPassword?.length < 8 ||
    req.body.confirmNewPassword?.length > 16
  ) {
    throw new ErrorHandler("password must be 8 and 16 characters.", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await database.query(`UPDATE users SET Password = $1 WHERE id = $2`, [
    hashedPassword,
    req.user.id,
  ]);

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    throw new ErrorHandler("please Provide all required fields");
  }

  if (name.trim().length === 0 || email.trim().length === 0) {
    throw new ErrorHandler("Name & email cannot be empty.", 400);
  }

  let avatarData = {};
  if (req.files && req.files.avatar) {
    const { avatar } = req.files;

    if (req.user?.avatar?.public_id) {
      await cloudinary.uploader.destroy(req.user.avatar.public_id);
    }
    const newProfileImage = await cloudinary.uploader.upload(
      avatar.tempFilePath,
      {
        folder: "Ecommerce_Avatars",
        width: 150,
        crop: "scale",
      },
    );
    avatarData = {
      public_id: newProfileImage.public_id,
      url: newProfileImage.secure_url,
    };
  }

  let user;

  if (Object.keys(avatarData).length === 0) {
    user = await database.query(
      `UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *`,
      [name, email, req.user.id],
    );
  } else {
    user = await database.query(
      `UPDATE users SET name = $1, email = $2, avatar = $3 WHERE id = $4 RETURNING *`,
      [name, email, avatarData, req.user.id],
    );
  }

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user: user.rows[0],
  });
});
