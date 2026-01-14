import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import { toggleAuthPopup } from "./popupSlice";

export const register = createAsyncThunk(
  "auth/register",
  async (data, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/register", data);
      toast.success("You Register Successfully" || res.data.message);
      thunkApi.dispatch(toggleAuthPopup());
      return res.data.user;
    } catch (error) {
      toast.error(error.response.data.message);
      return thunkApi.rejectWithValue(error.response.data.message);
    }
  }
);

export const login = createAsyncThunk(
  "auth/register",
  async (data, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/login", data);
      toast.success("You Register Successfully" || res.data.message);
      thunkApi.dispatch(toggleAuthPopup());
      return res.data.user;
    } catch (error) {
      toast.error(error.response.data.message);
      return thunkApi.rejectWithValue(error.response.data.message);
    }
  }
);

export const getUser = createAsyncThunk("auth/login", async (_, thunkApi) => {
  try {
    const res = await axiosInstance.get("/me");
    return res.data.user;
  } catch (error) {
    return thunkApi.rejectWithValue(
      error.response.data.message || "failed to get User"
    );
  }
});

export const logout = createAsyncThunk("auth/login", async (_, thunkApi) => {
  try {
    const res = await axiosInstance.get("/logout");
    return res.data.user;
  } catch (error) {
    return thunkApi.rejectWithValue(
      error.response.data.message || "failed to logout"
    );
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,
    isUpdatingPassword: false,
    isRequestingForToken: false,
    isCheckingAuth: true,
  },
  extraReducers: (builder) => {},
});

export default authSlice.reducer;
