import { createSlice } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import {
  toggleCreateProductModal,
  toggleUpdateProductModal,
} from "./extraSlice";

const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    fetchingProducts: false,
    products: [],
    totalProducts: 0,
  },
  reducers: {
    // Create
    createProductRequest(state) {
      state.loading = true;
    },
    createProductSuccess(state, action) {
      state.loading = false;
      state.products = [action.payload, ...state.products];
      state.totalProducts += 1;
    },
    createProductFailed(state) {
      state.loading = false;
    },

    // Get All
    getAllProductsRequest(state) {
      state.fetchingProducts = true;
    },
    getAllProductsSuccess(state, action) {
      state.fetchingProducts = false;
      state.products = action.payload.products;
      state.totalProducts = action.payload.totalProducts;
    },
    getAllProductsFailed(state) {
      state.fetchingProducts = false;
    },

    // Update
    updateProductRequest(state) {
      state.loading = true;
    },
    updateProductSuccess(state, action) {
      state.loading = false;
      state.products = state.products.map((product) =>
        product.id === action.payload.id ? action.payload : product,
      );
    },
    updateProductFailed(state) {
      state.loading = false;
    },

    // Delete
    deleteProductRequest(state) {
      state.loading = true;
    },
    deleteProductSuccess(state, action) {
      state.loading = false;
      state.products = state.products.filter(
        (product) => product.id !== action.payload,
      );
      state.totalProducts = Math.max(0, state.totalProducts - 1);
    },
    deleteProductFailed(state) {
      state.loading = false;
    },
  },
});

// ==========================
// THUNKS
// ==========================

// Create Product
export const createNewProduct = (data) => async (dispatch) => {
  try {
    dispatch(productSlice.actions.createProductRequest());

    const res = await axiosInstance.post("/product/admin/create", data);
    dispatch(productSlice.actions.createProductSuccess(res.data.product));

    toast.success(res.data.message || "Product Created Successfully.");
    dispatch(toggleCreateProductModal());
  } catch (error) {
    dispatch(productSlice.actions.createProductFailed());
    toast.error(error.response?.data?.message || "Failed to create product.");
  }
};

// Fetch All Products
export const fetchAllProducts =
  (page = 1) =>
  async (dispatch) => {
    try {
      dispatch(productSlice.actions.getAllProductsRequest());

      const res = await axiosInstance.get(`/product?page=${page}`);

      dispatch(productSlice.actions.getAllProductsSuccess(res.data));
    } catch (error) {
      dispatch(productSlice.actions.getAllProductsFailed());
      toast.error(error.response?.data?.message || "Failed to fetch products.");
    }
  };

// Update Product
export const updateProduct = (id, data) => async (dispatch) => {
  console.log(data, "data in product ");
  console.log(id, "id in product ");
  try {
    console.log(data, "in product admin");
    console.log({ id, data }, "in product admin id");
    dispatch(productSlice.actions.updateProductRequest());

    const res = await axiosInstance.put(
      `/product/admin/product-update/${id}`,
      data,
    );
    dispatch(productSlice.actions.updateProductSuccess(res.data.updatedProduct));

    toast.success(res.data.message || "Product updated Successfully.");
    dispatch(toggleUpdateProductModal());
  } catch (error) {
    dispatch(productSlice.actions.updateProductFailed());
    toast.error(error.response?.data?.message || "Failed to update product.");
  }
};

// Delete Product
export const deleteProduct =
  (id, page = 1) =>
  async (dispatch, getState) => {
    try {
      dispatch(productSlice.actions.deleteProductRequest());

      const res = await axiosInstance.delete(
        `/product/admin/product-delete/${id}`,
      );

      dispatch(productSlice.actions.deleteProductSuccess(id));
      toast.success(res.data.message || "Product deleted successfully.");

      // Handle pagination safely
      const state = getState();
      const updatedTotal = state.product.totalProducts;

      const updateMaxPage = Math.max(1, Math.ceil(updatedTotal / 10));

      const validPage = Math.min(page, updateMaxPage);

      dispatch(fetchAllProducts(validPage));
    } catch (error) {
      dispatch(productSlice.actions.deleteProductFailed());
      toast.error(error.response?.data?.message || "Failed to delete product.");
    }
  };

export default productSlice.reducer;
