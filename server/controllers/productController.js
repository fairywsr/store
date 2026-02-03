import { asyncHandler } from "../middlewares/asyncHandler.js";
import ErrorHandler from "../middlewares/ApiError.js";
import database from "../database/db.js";
import { v2 as cloudinary } from "cloudinary";
import { getAIRecommendation } from "../utils/getAIRecommendation.js";
export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, stock } = req.body;

  if (!name || !description || !price || !category || !stock) {
    throw new ErrorHandler("Please provide complete product details", 400);
  }

  const created_by = req.user?.id;

  let uploadImages = [];
  if (req.files && req.files.images) {
    const images = Array.isArray(req.files.images)
      ? req.files.images
      : [req.files.images];

    for (const image of images) {
      const result = await cloudinary.uploader.upload(image.tempFilePath, {
        folder: "Ecommerce_Product_Images",
        width: 1000,
        crop: "scale",
      });

      uploadImages.push({
        url: result.secure_url,
        public_id: result.public_id,
      });
    }
  }

  const product = await database.query(
    `
        INSERT INTO products (name, description, price, category, stock, images, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
        `,
    [
      name,
      description,
      price / 282,
      category,
      stock,
      JSON.stringify(uploadImages),
      created_by,
    ],
  );

  res.status(201).json({
    success: true,
    message: "Product Created successfully.",
    product: product.rows[0],
  });
});

export const fetchAllProducts = asyncHandler(async (req, res) => {
  const { availability, price, category, ratings, search } = req.query;

  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const conditions = [];
  let values = [];
  let index = 1;

  let paginationPlaceholders = [];

  // # filter products by availability
  if (availability === "in-stock") {
    conditions.push("stock > 5");
  } else if (availability === "limited") {
    conditions.push("stock > 0 AND stock <= 5");
  } else if (availability === "out-of-stock") {
    conditions.push("stock = 0");
  }

  // # filter products by price
  if (price && price.includes("-")) {
    const [minPrice, maxPrice] = price.split("-");
    conditions.push(`price BETWEEN $${index} AND $${index + 1}`);
    values.push(Number(minPrice), Number(maxPrice));
    index += 2;
  }

  // # filter products by category
  if (category) {
    conditions.push(`category ILIKE $${index}`);
    values.push(`%${category}%`);
    index++;
  }

  // # filter products by ratings
  if (ratings) {
    conditions.push(`ratings >= $${index}`);
    values.push(ratings);
    index++;
  }

  //# add search query
  if (search) {
    conditions.push(
      `(p.name ILIKE $${index} OR p.description ILIKE $${index + 1})`,
    );
    values.push(`%${index}%`);
    values.push(`%${search}%`);
    index += 2;
  }

  const whereClause = conditions.length
    ? ` WHERE ${conditions.join(" AND ")}`
    : "";

  // Get count of filtered products
  const totalProductsResult = await database.query(
    `SELECT COUNT(*) FROM products p ${whereClause}`,
    values,
  );

  const totalProducts = parseInt(totalProductsResult.rows[0].count);

  paginationPlaceholders.limit = `$${index}`;
  values.push(limit);
  index++;

  paginationPlaceholders.offset = `$${index}`;
  values.push(offset);
  index++;

  // # fetch with reviews
  const query = `
  SELECT p.*,
  COUNT(r.id) AS review_count
  FROM products p 
  LEFT JOIN reviews r ON p.id = r.product_id 
  ${whereClause}
  GROUP BY p.id
  ORDER BY p.created_at DESC
  LIMIT ${paginationPlaceholders.limit}
  OFFSET ${paginationPlaceholders.offset}
  `;

  const result = await database.query(query, values);

  // query for facting new products
  const newProductsQuery = `
  SELECT P.*,
  COUNT(P.id) AS review_count
  FROM products p
  LEFT JOIN reviews r ON p.id = r.product_id
  WHERE p.created_at >= NOW() - INTERVAL '30 days'
  GROUP BY p.id
  ORDER BY p.created_at DESC
  LIMIT 8
  `;

  const newProductResult = await database.query(newProductsQuery);

  // query for facting top rating products (rating > 4.5)
  const topRatedQuery = `
  SELECT P.*,
  COUNT(P.id) AS review_count
  FROM products p
  LEFT JOIN reviews r ON p.id = r.product_id
  WHERE p.ratings >= 4.5
  GROUP BY p.id
  ORDER BY p.ratings DESC, p.created_at DESC
  LIMIT 8
  `;

  const topRatedResult = await database.query(topRatedQuery);

  res.status(200).json({
    success: true,
    products: result.rows,
    totalProducts,
    newProducts: newProductResult.rows,
    topRatedProducts: topRatedResult.rows,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { name, description, price, category, stock } = req.body;

  if (!name || !description || !price || !category || !stock) {
    throw new ErrorHandler("Please provide complete product details", 400);
  }

  const product = await database.query("SELECT * FROM products WHERE id = $1", [
    productId,
  ]);

  if (product.rows.length === 0) {
    throw new ErrorHandler("Product Not found.", 404);
  }

  const result = await database.query(
    `
    UPDATE products SET name = $1, description = $2, price = $3, category = $4, stock = $5 WHERE id = $6 RETURNING *
    `,
    [name, description, price / 282, category, stock, productId],
  );

  res.status(200).json({
    success: true,
    message: "Product updated successfully",
    updatedProduct: result.rows[0],
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const product = await database.query("SELECT * FROM products WHERE id = $1", [
    productId,
  ]);

  if (product.rows.length === 0) {
    throw new ErrorHandler("Product Not found.", 404);
  }

  const images = product.rows[0].images;

  const deleteResult = await database.query(
    `DELETE FROM products WHERE id = $1 RETURNING *`,
    [productId],
  );

  if (deleteResult.rows.length === 0) {
    throw new ErrorHandler("Failed to delete product.", 500);
  }

  if (images && images.length > 0) {
    for (const image of images) {
      await cloudinary.uploader.destroy(image.public_id);
    }
  }

  res.status(200).json({
    success: true,
    message: "Product Deleted Successfully,",
    deleteProduct: deleteResult.rows[0],
  });
});

export const fetchSingleProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const result = await database.query(
    `
    SELECT p.*,
    COALESCE(
    json_agg(
    json_build_object(
    'review_id', r.id,
    'rating', r.rating,
    'comment', r.comment,
    'reviewer', json_build_object(
    'id', u.id,
    'name', u.name,
    'avatar', u.avatar
    )
    )
    )
    FILTER (WHERE r.id IS NOT NULL), '[]'
    ) AS reviews
     FROM products p 
     LEFT JOIN reviews r ON p.id = r.product_id
     LEFT JOIN users u ON r.user_id = u.id
    WHERE p.id = $1
    GROUP BY p.id
    `,
    [productId],
  );

  res.status(200).json({
    success: true,
    message: "Product fetched successfully",
    product: result.rows[0],
  });
});

export const postProductReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    throw new ErrorHandler("please provide rating and comment,", 400);
  }

  const purchaseCheckQuery = `
  SELECT oi.product_id
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  JOIN payments p ON p.order_id = o.id
  WHERE o.buyer_id = $1
  AND oi.product_id = $2
  And p.payment_status = 'Paid'
  LIMIT 1
  `;

  const { rows } = await database.query(purchaseCheckQuery, [
    req.user.id,
    productId,
  ]);

  if (rows.length === 0) {
    return res.status(403).json({
      success: false,
      message: "You can only review a product, you've purchased.",
    });
  }

  const product = database.query(
    `
    SELECT * FROM products WHERE id = $1
    `,
    [productId],
  );

  if ((await product).rows.length === 0) {
    throw new ErrorHandler("Product not found", 404);
  }

  const isAlreadyReviewed = await database.query(
    `
       SELECT * FROM reviews WHERE product_id = $1 AND user_id = $2
    `,
    [productId, req.user.id],
  );

  let review;
  if (isAlreadyReviewed.rows.length > 0) {
    review = await database.query(
      `UPDATE reviews SET rating = $1, comment = $2 WHERE prroduct_id = $3 AND user_id = $4 RETURNING *`,
      [rating, comment, productId, req.user.id],
    );
  } else {
    review = await database.query(
      `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *
        `,
      [productId, req.user.id, rating, comment],
    );
  }

  const allReviews = await database.query(
    `
    SELECT AVG(rating) AS avg_rating FROM reviews WHERE  product_id = $1
    `,
    [productId],
  );

  const newAvgRating = allReviews.rows[0].avg_rating;

  const updateProduct = await database.query(
    `
    UPDATE products SET ratings = $1 WHERE id = $2 RETURNING *
    `,
    [newAvgRating, productId],
  );

  res.status(200).json({
    success: true,
    message: "Review Posted.",
    review: review.rows[0],
    product: updateProduct.rows[0],
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const review = await database.query(
    `
    SEKECT FROM reviews WHERE product_is = $1 AND user_id = $2 RETURNING *
    `,
    [productId, req.user.id],
  );

  if (review.rows.length === 0) {
    throw new ErrorHandler("Review not found", 404);
  }

  const allReviews = await database.query(
    `SELECT AVG(rating) AS avg_rating FROM reviews WHERE product_id = $1`,
    [productId],
  );

  const newAvgRating = allReviews.rows[0].avg_rating;

  const updatedProduct = await database.query(
    `UPDATE products SET ratings = $1 WHERE Id = $2 RETURNING *
    `,
    [newAvgRating, productId],
  );

  res.status(200).json({
    success: true,
    message: "You'r review has been deleted",
    review: review.rows[0],
    product: updatedProduct.rows[0],
  });
});

export const fetchAIFilteredProducts = asyncHandler(async (req, res) => {
  console.log(req.body);
  const { userPrompt } = req.body;

  if (!userPrompt) {
    throw new ErrorHandler("Provide a valid prompt", 400);
  }
  console.log("line 412", userPrompt);

  const filteredKeywords = (query) => {
    const stopWords = new Set([
      "the",
      "they",
      "them",
      "then",
      "I",
      "we",
      "you",
      "he",
      "she",
      "it",
      "is",
      "a",
      "an",
      "of",
      "and",
      "or",
      "to",
      "for",
      "from",
      "on",
      "who",
      "whom",
      "why",
      "when",
      "which",
      "with",
      "this",
      "that",
      "in",
      "at",
      "by",
      "be",
      "not",
      "was",
      "were",
      "has",
      "have",
      "had",
      "do",
      "does",
      "did",
      "so",
      "some",
      "any",
      "how",
      "can",
      "could",
      "should",
      "would",
      "there",
      "here",
      "just",
      "than",
      "because",
      "but",
      "its",
      "it's",
      "if",
      ".",
      ",",
      "!",
      "?",
      ">",
      "<",
      ";",
      "`",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
    ]);
    return query
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((word) => !stopWords.has(word))
      .map((word) => `%${word}%`);
  };

  const keywords = filteredKeywords(userPrompt);
  console.log("line 502", keywords);

  // step1: basic SQl filtering
  const result = await database.query(
    `SELECT * FROM products
    WHERE name ILIKE ANY($1)
    OR description ILIKE ANY($1)
    OR category ILIKE ANY($1)
    LIMIT 200;`,
    [keywords],
  );

  const filteredProducts = result.rows;
  if (filteredProducts.length === 0) {
    return res.status(200).json({
      success: true,
      message: "No product found matching your prompt,",
      products: [],
    });
  }

  // step 2 AI filtering
  const { success, products } = await getAIRecommendation(
    req,
    userPrompt,
    filteredProducts,
  );
  console.log("filtered proucts:", filteredProducts);
  res.status(200).json({
    success: success,
    message: "AI filtered products,",
    products,
  });
  console.log("products", products);
});
