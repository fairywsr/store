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
    loginRequest(state) {
      state.loading = true;
    },
    loginSuccess(state, action) {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    loginFailed(state) {
      state.loading = false;
    },
    getUserRequest(state) {
      state.loading = true;
    },
    getUserSuccess(state, action) {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    getUserFailed(state) {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
    },
    logOutRequest(state) {
      state.loading = true;
    },
    logOutSuccess(state, action) {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
    },
    logOutFailed(state) {
      state.loading = false;
    },
    forgetPasswordRequest(state) {
      state.loading = true;
    },
    forgetPasswordSuccess(state, action) {
      state.loading = false;
    },
    forgetPasswordFailed(state) {
      state.loading = false;
    },
    resetPasswordRequest(state) {
      state.loading = true;
    },
    resetPasswordSuccess(state, action) {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
    },
    resetPasswordFailed(state) {
      state.loading = false;
    },
    updateProfileRequest(state) {
      state.loading = true;
    },
    updateProfileSuccess(state, action) {
      state.loading = false;
      state.user = action.payload;
    },
    updateProfileFailed(state) {
      state.loading = false;
    },
    updatePasswordRequest(state) {
      state.loading = true;
    },
    updatePasswordSuccess(state, action) {
      state.loading = false;
    },
    updatePasswordFailed(state) {
      state.loading = false;
    },
    resetAuthSlice(state) {
      state.loading = false;
      state.user = state.user;
      state.isAuthenticated = state.isAuthenticated;
    },
  },
});

export const login = (data) => async (dispatch) => {
  dispatch(authSlice.actions.loginRequest());
  try {
    await axiosInstance.post("/auth/login", data).then((res) => {
      if (res.data.user.role === "Admin") {
        dispatch(authSlice.actions.loginSuccess(res.data.user));
        toast.success(res.data.message);
      } else {
        dispatch(authSlice.actions.loginFailed());
        toast.error(res.data.message);
      }
    });
  } catch (error) {
    dispatch(authSlice.actions.logOutFailed());
    toast.error(error.response.data.message || "Login failed");
  }
};
export const getUser = () => async (dispatch) => {
  dispatch(authSlice.actions.loginRequest());
  try {
    await axiosInstance.get("/auth/me").then((res) => {
      dispatch(authSlice.actions.getUserSuccess(res.data.user));
      console.log("get user in auth store", res.data.user);
    });
  } catch (error) {
    dispatch(authSlice.actions.getUserFailed());
    console.log("get user function  failed", error);
  }
};
export const logOut = () => async (dispatch) => {
  dispatch(authSlice.actions.logOutRequest());

  try {
    await axiosInstance.get("/auth/logout").then((res) => {
      dispatch(authSlice.actions.logOutSuccess());
      toast.success(res.data.message);
      dispatch(authSlice.actions.resetAuthSlice());
    });
  } catch (error) {
    dispatch(authSlice.actions.getUserFailed());
    toast.error(error.response.data.message || "Logout Failed");
    dispatch(authSlice.actions.resetAuthSlice());
  }
};
export const forgetPassword = (email) => async (dispatch) => {
  dispatch(authSlice.actions.forgetPasswordRequest());

  try {
    await axiosInstance
      .post(`/auth/password/forget?frontendUrl=http://localhost:5173`, {
        email,
      })
      .then((res) => {
        dispatch(authSlice.actions.forgetPasswordSuccess());
        toast.success(res.data.message);
      });
  } catch (error) {
    dispatch(authSlice.actions.forgetPasswordFailed());
    toast.error(
      error.response?.data?.message || "Can't request fro reset Password.",
    );
  }
};
export const resetPassword = (newData, token) => async (dispatch) => {
  dispatch(authSlice.actions.resetPasswordRequest());

  try {
    await axiosInstance
      .put(`/auth/password-reset/${token}`, newData)
      .then((res) => {
        dispatch(authSlice.actions.resetPasswordSuccess(res.data.user));
        toast.success(res.data.message);
      });
  } catch (error) {
    dispatch(authSlice.actions.forgetPasswordFailed());
    toast.error(error.response.data.message || "Failed to reset password.");
  }
};
export const updateAdminProfile = (data) => async (dispatch) => {
  dispatch(authSlice.actions.updateProfileRequest());

  try {
    await axiosInstance.put(`/auth/profile/update`, data).then((res) => {
      dispatch(authSlice.actions.resetPasswordSuccess(res.data.user));
      toast.success(res.data.message);
    });
  } catch (error) {
    dispatch(authSlice.actions.updateProfileFailed());
    toast.error(error.response.data.message || "Failed to update profile.");
  }
};
export const updateAdminPassword = (data) => async (dispatch) => {
  dispatch(authSlice.actions.updatePasswordRequest());

  try {
    await axiosInstance.put(`/auth/password/update`, data).then((res) => {
      dispatch(authSlice.actions.updatePasswordRequest());
      toast.success(res.data.message);
    });
  } catch (error) {
    dispatch(authSlice.actions.updatePasswordFailed());
    toast.error(error.response.data.message || "Failed to update password.");
  }
};

export const resetAuthSlice = () => (dispatch) => {
  dispatch(authSlice.actions.resetAuthSlice());
};

export default authSlice.reducer;
