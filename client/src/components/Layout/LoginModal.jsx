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

  const [mode, setMode] = useState("signUp"); // signUp | login | forget | resetPassword
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // detect resetPassword URL and open popup with reset Password
  useEffect(() => {
    if (location.pathname.startsWith("/password-reset/")) {
      setMode("reset");
      dispatch(toggleAuthPopup());
    }
  }, [location.pathname, dispatch]);

  // handle submit
  const handlesubmit = (e) => {
    e.preventDefault();

    data.append("email", formData.email);
    data.append("password", formData.password);
    if (mode === "signUp") {
      data.append("email", formData.name);
    }

    if (mode == "forget") {
      dispatch(forgetPassword({ email: formData.email })).then(() => {
        setMode("logIn");
      });
      return;
    }
  };

  if (mode === "reset") {
    const token = location.pathname.split("/") / pop();
    dispatch(
      resetPassword({
        token,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      }),
    );
    return;
  }

  if (mode === "signUp") {
    const data = new FormData();
    dispatch(register(data));
  } else {
    dispatch(login(data));
  }

  if (authUser) {
    setFormData({ naem: "", email: "", password: "", confirmPassword: "" });
  }

  let isLoading = isSigningUp || isLoggingIn || isRequestingForToken;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* overlay */}
        <div className="absolute inset-0 backdrop-blur-md bg-(hsla(var(--glass-bg)))" />

        <div className="relative z-10 glass-panel w-full max-w-md mx-4 animate-fade-in-up">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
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
              onClick={() => toggleAuthPopup()}
              className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
            >
              <X className="w-5 h-5 text-primary" />
            </button>
          </div>

          {/* Authentication form */}
          <form onSubmit={handlesubmit} className="space-y-4">
            {/* Full Name onlt for signUp */}
            {mode === "signUp" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none"
                  required
                />
              </div>
            )}

            {/* Email visible in all modes except Reset Mode */}
            {mode !== "reset" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none"
                  required
                />
              </div>
            )}

            {/* Password visible in all modes Except forget mode */}
            {mode !== "forget" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none"
                  required
                />
              </div>
            )}

            {/* confirm password only show for reset mode */}
            {mode === "reset" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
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
                  className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none"
                  required
                />
              </div>
            )}

            {/* Forget password toggle botton */}
            {mode === "logIn" && (
              <div className="text-right text-sm">
                <button
                  type="button"
                  onClick={() => setMode("forget")}
                  className="text-primary hover:text-accent animate-smooth"
                >
                  forget Password
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 gradient-primary flex justify-center items-center gap-2 text-primary-foreground rounded-lg font-semibold animate-smooth ${isLoading ? "opicity-70 cursor-not-allowed" : "hover:glow-on-hover"}`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>
                    {mode === "reset"
                      ? "Reseting Password..."
                      : mode === "signUp"
                        ? "Signing up..."
                        : mode === "forgot"
                          ? "Requesting For Email..."
                          : "Login in..."}
                  </span>
                </>
              ) : mode === "reset" ? (
                "Reset Password"
              ) : mode === "Signup" ? (
                "Create Account"
              ) : mode === "forgot" ? (
                "Send Reset Email"
              ) : (
                " Log In"
              )}
            </button>
          </form>

          {/* Mode Toggle */}
          {["signIn", "logIn"].includes(mode) && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode((prev) => (prev === "signUp" ? "logIn" : "signUp"));
                }}
                className="text-primary hover:text-accent animate-smooth"
              >
                {node === "signUp"
                  ? "Already have an account? Login"
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default LoginModal;
