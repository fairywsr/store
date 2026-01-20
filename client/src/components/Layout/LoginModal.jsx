import { useState, useEffect } from "react";
import { X, Mail, Lock, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { toggleAuthPopup } from "../../store/slices/popupSlice";
import {
  forgetPassword,
  login,
  register,
  resetPassword,
} from "../../store/slices/authSlice";

const LoginModal = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const { authUser, isSigningUp, isLoggingIn, isRequestingForToken } =
    useSelector((state) => state.auth);
  const { isAuthPopupOpen } = useSelector((state) => state.popup);

  // MODES: signUp | logIn | forgot | reset
  const [mode, setMode] = useState("logIn");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  /* ================================
     Detect reset password URL
  ================================= */
  useEffect(() => {
    if (location.pathname.startsWith("/password-reset/")) {
      setMode("reset");
      dispatch(toggleAuthPopup());
    }
  }, [location.pathname, dispatch]);

  /* ================================
     Handle Submit
  ================================= */
  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "signUp") {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("password", formData.password);
      dispatch(register(data));
      return;
    }

    if (mode === "logIn") {
      dispatch(
        login({
          email: formData.email,
          password: formData.password,
        }),
      );
      return;
    }

    if (mode === "forgot") {
      dispatch(forgetPassword({ email: formData.email }));
      return;
    }

    if (mode === "reset") {
      const token = location.pathname.split("/").pop();
      dispatch(
        resetPassword({
          token,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      );
    }
  };

  /* ================================
     Reset form after login/signup
  ================================= */
  useEffect(() => {
    if (authUser) {
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
    }
  }, [authUser]);

  const isLoading = isSigningUp || isLoggingIn || isRequestingForToken;

  if (!isAuthPopupOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={() => dispatch(toggleAuthPopup())}
      />

      <div className="relative z-10 glass-panel w-full max-w-md mx-4 p-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-primary">
            {mode === "reset"
              ? "Reset Password"
              : mode === "signUp"
                ? "Create Account"
                : mode === "forgot"
                  ? "Forget Password"
                  : "Welcome Back"}
          </h2>

          <button
            onClick={() => dispatch(toggleAuthPopup())}
            className="p-2 rounded-lg glass-card hover:glow-on-hover"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          {mode === "signUp" && (
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" />
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full pl-10 py-3 rounded-lg bg-secondary"
                required
              />
            </div>
          )}

          {/* Email */}
          {mode !== "reset" && (
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-10 py-3 rounded-lg bg-secondary"
                required
              />
            </div>
          )}

          {/* Password */}
          {mode !== "forgot" && (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-10 py-3 rounded-lg bg-secondary"
                required
              />
            </div>
          )}

          {/* Confirm Password */}
          {mode === "reset" && (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" />
              <input
                type="password"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    confirmPassword: e.target.value,
                  })
                }
                className="w-full pl-10 py-3 rounded-lg bg-secondary"
                required
              />
            </div>
          )}

          {/* Forgot Password */}
          {mode === "logIn" && (
            <div className="text-right text-sm">
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-primary"
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg font-semibold gradient-primary"
          >
            {isLoading
              ? "Please wait..."
              : mode === "reset"
                ? "Reset Password"
                : mode === "signUp"
                  ? "Create Account"
                  : mode === "forgot"
                    ? "Send Reset Email"
                    : "Log In"}
          </button>
        </form>

        {/* Mode Toggle */}
        {["signUp", "logIn"].includes(mode) && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() =>
                setMode((prev) => (prev === "signUp" ? "logIn" : "signUp"))
              }
              className="text-primary"
            >
              {mode === "signUp"
                ? "Already have an account? Login"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginModal;
