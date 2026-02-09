import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import { toggleAIModal } from "./popupSlice";
import { act } from "react";
// 14: 00
export const fetchAllProducts = createAsyncThunk(
  "/product/fetchAll",
  async (
    {
      availability = "",
      price = "0-10000",
      category = "",
      ratings = "",
      search = "",
      page = 1,
    },
    thunkAPI,
  ) => {
    try {
      const params = new URLSearchParams();

      if (category) params.append("category", category);
      if (price) params.append("price", price);
      if (availability) params.append("availability", availability);
      if (ratings) params.append("ratings", ratings);
      if (search) params.append("search", search);
      if (page) params.append("page", page);

      const res = await axiosInstance.get(`/product/?${params.toString()}`);

      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error?.response?.data?.message || "Failed to fetch products",
      );
    }
  },
);
export const fetchproductdetails = createAsyncThunk(
  "product-single-product",
  async (id, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/product/singleproduct/${id}`);
      console.log(`product:${res.data.product}`);
      return res.data.product;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to fetch product details",
      );
    }
  },
);
export const postProductReviews = createAsyncThunk(
  "post-product-reviews",
  async ({ productId, review }, thunkAPI) => {
    const state = thunkAPI.getState();
    const authUser = state.auth.authUser;
    try {
      const res = await axiosInstance.put(
        `/product/post-new-review/${productId}`,
        review,
      );
      toast.message(res.data.message);
      return {
        review: res.data.review,
        authUser,
      };
    } catch (error) {
      toast.error(error.response.data.message || "Failed to post review");
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to post review",
      );
    }
  },
);
export const deleteProductReviews = createAsyncThunk(
  "delete-product-reviews",
  async ({ productId, reviewId }, thunkAPI) => {
    try {
      const res = await axiosInstance.delete(
        `/product/delete-review/${productId}`,
      );
      toast.message(res.data.message);
      return reviewId;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to delete review");
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to delete review",
      );
    }
  },
);
export const fetchproductWithAI = createAsyncThunk(
  "product-ai-search",
  async (userPrompt, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/product/ai-search", {
        userPrompt,
      });
      console.log(userPrompt);

      thunkAPI.dispatch(toggleAIModal());
      return res.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch filtered AI product";

      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const { authUser } = useSelector((state) => state.auth);

const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    products: [],
    productDetails: {},
    totalProducts: 0,
    topRatedProducts: [],
    newProducts: [],
    aiSearching: false,
    isReviewDeleting: false,
    isPostingReview: false,
    productReviews: [],
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.newProducts = action.payload.newProducts;
        state.topRatedProducts = action.payload.topRatedProducts;
        state.totalProducts = action.payload.totalProducts;
      })
      .addCase(fetchAllProducts.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchproductdetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchproductdetails.fulfilled, (state, action) => {
        state.loading = false;
        state.productDetails = action.payload;
        state.productReviews = action.payload.reviews;
      })
      .addCase(fetchproductdetails.rejected, (state) => {
        state.loading = false;
      })
      .addCase(postProductReviews.pending, (state) => {
        state.isPostingReview = true;
      })
      .addCase(postProductReviews.fulfilled, (state, action) => {
        state.isPostingReview = false;
        const newReview = action.payload.review;
        const authUser = action.payload.authUser;

        const existingReviewIndex = state.productReviews.findIndex(
          (rev) => rev.reviewer?.id === newReview.user_id,
        );
        if (existingReviewIndex !== -1) {
          state.productReviews[existingReviewIndex].rating = Number(
            newReview.rating,
          );
          state.productReviews = [existingReviewIndex].comment =
            newReview.conment;
        } else {
          state.productReviews = [
            {
              ...newReview,
              reviewer: {
                id: authUser?.id,
                name: authUser?.name,
                avatar: authUser?.avatar?.url,
              },
            },
            ...state.productReviews,
          ];
        }
      })
      .addCase(postProductReviews.rejected, (state) => {
        state.isPostingReview = false;
      })
      .addCase(deleteProductReviews.pending, (state) => {
        state.isReviewDeleting = true;
      })
      .addCase(deleteProductReviews.fulfilled, (state, action) => {
        state.isReviewDeleting = false;
        state.productReviews = state.productReviews.filter(
          (review) => review.review_id !== action.payload,
        );
      })
      .addCase(deleteProductReviews.rejected, (state) => {
        state.isReviewDeleting = false;
      })
      .addCase(fetchproductWithAI.pending, (state) => {
        state.aiSearching = true;
      })
      .addCase(fetchproductWithAI.fulfilled, (state, action) => {
        state.aiSearching = false;
        state.products = action.payload.products;
        state.totalProducts = action.payload.products.length;
      })
      .addCase(fetchproductWithAI.rejected, (state) => {
        state.aiSearching = false;
      });
  },
});

export default productSlice.reducer;
