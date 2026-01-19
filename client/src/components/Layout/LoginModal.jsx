import { useState, useEffect } from "react";
import { X, Mail, Lock, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { toggleAuthPopup } from "../../store/slices/popupSlice";
import { forgetPassword } from "../../store/slices/authSlice";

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

    const data = new FormData();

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

  return <></>;
};

export default LoginModal;
