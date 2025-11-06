import { createUserTable } from "../models/user.table.js";
import { createOrdersTable } from "../models/ordersTable.js";
import { createPaymentsTable } from "../models/paymentsTable.js";
import { createOrderItemTable } from "../models/orderItemsTable.js";
import { createProductReviewsTable } from "../models/productReviews.js";
import { createShippingInfoTable } from "../models/shippingInfoTable.js";
import { createProductsTable } from "../models/productTable.js";

export const createTables = async () => {
  try {
    await createUserTable();
    await createProductsTable();
    await createProductReviewsTable();
    await createOrdersTable();
    await createOrderItemTable();
    await createShippingInfoTable();
    await createPaymentsTable();

    console.log("All tables created successfully");
  } catch (error) {
    console.error("error while creating tables");
  }
};
