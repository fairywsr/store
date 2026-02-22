import { createSlice } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    loading: false,
    user: null,
    isAuthenticated: false,
  },
  reducers: {
    loginRequest: (state) => {
      state.loading = true;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    loginFailed: (state) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
    },

    getUserRequest: (state) => {
      state.loading = true;
    },
    getUserSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    getUserFailed: (state) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
    },

    logOutRequest: (state) => {
      state.loading = true;
    },
    logOutSuccess: (state) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
    },
    logOutFailed: (state) => {
      state.loading = false;
    },

    forgetPasswordRequest: (state) => {
      state.loading = true;
    },
    forgetPasswordSuccess: (state) => {
      state.loading = false;
    },
    forgetPasswordFailed: (state) => {
      state.loading = false;
    },

    resetPasswordRequest: (state) => {
      state.loading = true;
    },
    resetPasswordSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    resetPasswordFailed: (state) => {
      state.loading = false;
    },

    updateProfileRequest: (state) => {
      state.loading = true;
    },
    updateProfileSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload;
    },
    updateProfileFailed: (state) => {
      state.loading = false;
    },

    updatePasswordRequest: (state) => {
      state.loading = true;
    },
    updatePasswordSuccess: (state) => {
      state.loading = false;
    },
    updatePasswordFailed: (state) => {
      state.loading = false;
    },

    resetAuthSlice: (state) => {
      state.loading = false;
    },
  },
});

// ================= LOGIN =================

export const login = (data) => async (dispatch) => {
  dispatch(authSlice.actions.loginRequest());

  try {
    const res = await axiosInstance.post("/auth/login", data);

    if (res.data.user.role === "Admin") {
      dispatch(authSlice.actions.loginSuccess(res.data.user));
      toast.success(res.data.message);
    } else {
      dispatch(authSlice.actions.loginFailed());
      toast.error("Unauthorized access");
    }
  } catch (error) {
    dispatch(authSlice.actions.loginFailed());
    toast.error(error.response?.data?.message || "Login failed");
  }
};

// ================= GET USER =================

export const getUser = () => async (dispatch) => {
  dispatch(authSlice.actions.getUserRequest());

  try {
    const { data } = await axiosInstance.get("/auth/me");

    dispatch(authSlice.actions.getUserSuccess(data.user));
  } catch (error) {
    dispatch(authSlice.actions.getUserFailed());
    console.log("Get user failed:", error);
  }
};

// ================= LOGOUT =================

export const logOut = () => async (dispatch) => {
  dispatch(authSlice.actions.logOutRequest());

  try {
    const { data } = await axiosInstance.get("/auth/logout");

    dispatch(authSlice.actions.logOutSuccess());
    toast.success(data.message);
  } catch (error) {
    dispatch(authSlice.actions.logOutFailed());
    toast.error(error.response?.data?.message || "Logout failed");
  }
};

// ================= FORGET PASSWORD =================

export const forgetPassword = (email) => async (dispatch) => {
  dispatch(authSlice.actions.forgetPasswordRequest());

  try {
    const { data } = await axiosInstance.post(`/auth/password/forget`, {
      email,
    });

    dispatch(authSlice.actions.forgetPasswordSuccess());
    toast.success(data.message);
  } catch (error) {
    dispatch(authSlice.actions.forgetPasswordFailed());
    toast.error(
      error.response?.data?.message || "Can't request reset password.",
    );
  }
};

// ================= RESET PASSWORD =================

export const resetPassword = (newData, token) => async (dispatch) => {
  dispatch(authSlice.actions.resetPasswordRequest());

  try {
    const { data } = await axiosInstance.put(
      `/auth/password-reset/${token}`,
      newData,
    );

    dispatch(authSlice.actions.resetPasswordSuccess(data.user));
    toast.success(data.message);
  } catch (error) {
    dispatch(authSlice.actions.resetPasswordFailed());
    toast.error(error.response?.data?.message || "Failed to reset password.");
  }
};

// ================= UPDATE PROFILE =================

export const updateAdminProfile = (data) => async (dispatch) => {
  console.log(data, "in auth slice, 196");
  dispatch(authSlice.actions.updateProfileRequest());
  console.log(data, "in auth slice, 197");
  try {
    const res = await axiosInstance.put(`/auth/update-profile`, data);
    console.log(data, "in auth slice");
    dispatch(authSlice.actions.updateProfileSuccess(res.data.user));
    toast.success(res.data.message);
  } catch (error) {
    dispatch(authSlice.actions.updateProfileFailed());
    toast.error(error.response?.data?.message || "Failed to update profile.");
  }
};

// ================= UPDATE PASSWORD =================

export const updateAdminPassword = (data) => async (dispatch) => {
  dispatch(authSlice.actions.updatePasswordRequest());

  try {
    const res = await axiosInstance.put(`/auth/password-update`, data);

    dispatch(authSlice.actions.updatePasswordSuccess());
    toast.success(res.data.message);
  } catch (error) {
    dispatch(authSlice.actions.updatePasswordFailed());
    toast.error(error.response?.data?.message || "Failed to update password.");
  }
};

// ================= RESET SLICE =================

export const resetAuthSlice = () => (dispatch) => {
  dispatch(authSlice.actions.resetAuthSlice());
};

export default authSlice.reducer;
