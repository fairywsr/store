import { asyncHandler } from "../middlewares/asyncHandler.js";
import ErrorHandler from "../middlewares/ApiError.js";
import database from "../database/db.js";
import { v2 as cloudinary } from "cloudinary";
export const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;

  const totalUsersResult = await database.query(
    `SELECT COUNT(*) FROM users WHERE role = $1
        `,
    ["User"]
  );

  const totalUsers = parseInt(totalUsersResult.rows[0].count);

  const offset = (page - 1) * 10;

  const users = await database.query(
    `SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC LIMIT $2 OffSET $3`,
    ["User", 10, offset]
  );

  res.status(200).json({
    success: true,
    totalUsers,
    currentPage: page,
    users: users.rows,
  });
});

export const deleteUsers = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const deleteUser = await database.query(
    `
    DELETE FROM users WHERE id = $1 RETURNING *
    `,
    [id]
  );
  console.log(deleteUser);
  if (deleteUser.rows.length === 0) {
    throw new ErrorHandler("user not found", 404);
  }

  const avatar = deleteUser.rows[0].avatar;
  if (avatar?.public_id) {
    await cloudinary.uploader.destroy(avatar.public_id);
  }

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});

export const dashboardStats = asyncHandler(async (req, res) => {
  const today = new Date();
  const todayDate = today.toISOString().split("T")[0];
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdaydate = yesterday.toISOString().split("T")[0];

  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const currentMonthEnd = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  );

  const previousMonthStart = new Date(
    today.getFullYear(),
    today.getMonth() - 1,
    1
  );

  const previousMonthEnd = new Date(today.getFullYear(), today.getMonth(), -1);

  const totalRevenueAllTimeQuery =
    await database.query(` SELECT SUM(total_price) FROM orders
    `);

  const totalRevenueAllTime =
    parseInt(totalRevenueAllTimeQuery.rows[0].sum) || 0;

  // total Users
  const totalUsersCountQuery = await database.query(
    `SELECT COUNT(*) FROM users WHERE role = 'User'`
  );

  const totalUsersCount = parseInt(totalUsersCountQuery.rows[0].count) || 0;

  // order status counts
  const orderStatusCountQuery = await database.query(`
      SELECT order_status, COUNT(*) FROM orders GROUP BY order_status
      `);

  const orderStatusCounts = {
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };

  orderStatusCountQuery.rows.forEach((row) => {
    orderStatusCounts[row.order_status] = parseInt(row.count);
  });

  // today Revenue
  const todayRevenueQuery = await database.query(
    `
    SELECT SUM(total_price) FROM orders WHERE CREATED_AT::date = $1`,
    [todayDate]
  );
  const todayRevenue = parseInt(todayRevenueQuery.rows[0].sum) || 0;

  // yesterday Revenue
  const yesterdayRevenueQuery = await database.query(
    `
    SELECT SUM(total_price) FROM orders WHERE created_at::date = $1`,
    [yesterdaydate]
  );
  const yesterdayRevenue = parseInt(yesterdayRevenueQuery.rows[0].sum) || 0;

  // monthly sales for lie chart
  const monthlySalesQuery = await database.query(`
  SELECT 
    TO_CHAR(created_at, 'Mon YYYY') AS month,
    DATE_TRUNC('month', created_at) AS date,
    SUM(total_price) AS totalSales
  FROM orders
  GROUP BY DATE_TRUNC('month', created_at), TO_CHAR(created_at, 'Mon YYYY')
  ORDER BY DATE_TRUNC('month', created_at) ASC
`);

  const monthlySales = monthlySalesQuery.rows.map((row) => ({
    month: row.month,
    totalSales: parseInt(row.totalSales) || 0,
  }));

  // top five most sold products
  const topSellingProductsQuery = await database.query(`
      SELECT p.name,
      p.images->0->>'url' AS image,
      p.category,
      p.ratings,
      SUM(oi.quantity) AS total_sold
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY p.name, p.images, p.category, p.ratings
      ORDER BY total_sold DESC
      LIMIT 5`);

  const topSellingProducts = topSellingProductsQuery.rows;

  // total ssles of current Month
  const currentMonthTotalSalesQuery = await database.query(
    `
        SELECT SUM(total_price) AS total FROM orders
        WHERE created_at BETWEEN $1 AND $2`,
    [currentMonthStart, currentMonthEnd]
  );

  const currentMonthTotalSales =
    parseFloat(currentMonthTotalSalesQuery.rows[0].total) || 0;

  const lowStockProductsQuery = await database.query(
    `SELECT name, stock 
    FROM products WHERE stock <= 5`
  );

  const lowStockProducts = lowStockProductsQuery.rows;

  // Revenue Growth Rate (%)
  const lastMonthRevenueQuery = await database.query(
    `
    SELECT SUM(total_price) AS total FROM orders
    WHERE created_at BETWEEN $1 AND $2
    `,
    [previousMonthStart, previousMonthEnd]
  );

  const lastMonthRevenue = parseFloat(lastMonthRevenueQuery.rows[0].total || 0);

  let revenueGrowth = "0%";
  if (lastMonthRevenue > 0) {
    const growthRate =
      ((currentMonthTotalSales - lastMonthRevenue) / lastMonthRevenue) * 100;
    revenueGrowth = `${growthRate >= 0 ? "+" : ""}${growthRate.toFixed(2)}%`;
  }

  const newUsersThisMonthQuery = await database.query(
    ` SELECT COUNT(*) FROM users WHERE created_at >= $1 AND role = 'User'`,
    [currentMonthStart]
  );

  const newUsersThisMonth = parseInt(newUsersThisMonthQuery.rows[0].count) || 0;

  res.status(200).json({
    success: true,
    message: "Dashboard stats fetched Successfully",
    totalRevenueAllTime,
    todayRevenue,
    yesterdayRevenue,
    totalUsersCount,
    orderStatusCounts,
    monthlySales,
    currentMonthTotalSales,
    topSellingProducts,
    lowStockProducts,
    revenueGrowth,
    newUsersThisMonth,
  });
});
