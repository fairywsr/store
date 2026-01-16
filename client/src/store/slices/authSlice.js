import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import { toggleAuthPopup } from "./popupSlice";

// register function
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
  },
);

// login
export const login = createAsyncThunk("auth/login", async (data, thunkApi) => {
  try {
    const res = await axiosInstance.post("/auth/login", data);
    toast.success(res.data.message);
    thunkApi.dispatch(toggleAuthPopup());
    return res.data.user;
  } catch (error) {
    toast.error(error.response.data.message);
    return thunkApi.rejectWithValue(error.response.data.message);
  }
});

// get user
export const getUser = createAsyncThunk("auth/getUser", async (_, thunkApi) => {
  try {
    const res = await axiosInstance.get("/me");
    return res.data.user;
  } catch (error) {
    return thunkApi.rejectWithValue(
      error.response.data.message || "failed to get User",
    );
  }
});

// logout
export const logout = createAsyncThunk("auth/logout", async (_, thunkApi) => {
  try {
    const res = await axiosInstance.get("/logout");
    thunkApi.dispatch(toggleAuthPopup);
    return null;
  } catch (error) {
    toast.error(error.response.data.message);
    return thunkApi.rejectWithValue(
      error.response.data.message || "failed to logout",
    );
  }
});

// forgetPassword
export const forgetPassword = createAsyncThunk(
  "auth/forgetPassword",
  async (email, thunkApi) => {
    try {
      const res = await axiosInstance.post(
        "/auth/password/forget?frontendUrl=http://localhost:5173",
        email,
      );
      toast.success(res.data.message);
      return null;
    } catch (error) {
      toast.error(error.response.data.message);
      return thunkApi.rejectWithValue(error.response.data.message);
    }
  },
);

// resetPassword
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword, confirmNewPassword }, thunkApi) => {
    try {
      const res = await axiosInstance.put(`/auth/password-reset/${token}`, {
        newPassword,
        confirmNewPassword,
      });
      toast.success(res.data.message);
      return res.data.user;
    } catch (error) {
      toast.error(
        error.response.data.message || "Something went wrong. Please try again",
      );
      return thunkApi.rejectWithValue(error.response.data.message);
    }
  },
);

// updatePassword
export const updatePassword = createAsyncThunk(
  "auth/updatePassword",
  async (data, thunkApi) => {
    try {
      const res = await axiosInstance.put(`/auth/password-update`, data);
      toast.success(res.data.message);
      return res.data.user;
    } catch (error) {
      const message = error.response.data.message;
      toast.error(message);
      return thunkApi.rejectWithValue(message);
    }
  },
);

// updateProfile
export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (data, thunkApi) => {
    try {
      const res = await axiosInstance.put(`/auth/update-profile`, data);
      toast.success(res.data.message);
      return res.data.user;
    } catch (error) {
      const message = error.response.data.message;
      toast.error(message);
      return thunkApi.rejectWithValue(message);
    }
  },
);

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
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.isSigningUp = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isSigningUp = false;
        state.authUser = action.payload;
      })
      .addCase(register.rejected, (state) => {
        state.isSigningUp = false;
      })
      .addCase(login.pending, (state) => {
        state.isLoggingIn = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoggingIn = false;
        state.authUser = action.payload;
      })
      .addCase(login.rejected, (state) => {
        state.isLoggingIn = false;
      })
      .addCase(getUser.pending, (state, action) => {
        state.isCheckingAuth = true;
        state.authUser = null;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        state.authUser = action.payload;
      })
      .addCase(getUser.rejected, (state, action) => {
        state.isCheckingAuth = false;
        state.authUser = null;
      })
      .addCase(logout.fulfilled, (state, action) => {
        state.authUser = {};
      })
      .addCase(logout.rejected, (state, action) => {
        state.authUser = state.authUser;
      })
      .addCase(forgetPassword.pending, (state) => {
        state.isRequestingForToken = true;
      })
      .addCase(forgetPassword.fulfilled, (state, action) => {
        state.isRequestingForToken = false;
        state.authUser = action.payload;
      })
      .addCase(resetPassword.rejected, (state) => {
        state.isRequestingForToken = false;
      })
      .addCase(resetPassword.pending, (state) => {
        state.isUpdatingPassword = true;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.isUpdatingPassword = false;
        state.authUser = action.payload;
      })
      .addCase(resetPassword.rejected, (state) => {
        state.isUpdatingPassword = false;
      })
      .addCase(updatePassword.pending, (state) => {
        state.isUpdatingPassword = true;
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.isUpdatingPassword = false;
      })
      .addCase(updatePassword.rejected, (state) => {
        state.isUpdatingPassword = false;
      })
      .addCase(updateProfile.pending, (state) => {
        state.isUpdatingPassword = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isUpdatingPassword = false;
        state.authUser = action.payload;
      })
      .addCase(updateProfile.rejected, (state) => {
        state.isUpdatingPassword = false;
      });
  },
});

export default authSlice.reducer;
