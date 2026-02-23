import React, { useState } from "react";
import defaultAvatar from "../assets/avatar.jpg";
import Header from "./Header";
import { useDispatch, useSelector } from "react-redux";
import {
  updateAdminPassword,
  updateAdminProfile,
} from "../store/slices/authSlice";
import { toast } from "react-toastify";

const Profile = () => {
  const { user, loading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [editData, setEditData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [updatingSection, setUpdatingSection] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  console.log("line 28", passwordData);
  // ✅ Profile change
  const handleProfileChange = (e) => {
    setEditData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ✅ Avatar change
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    setAvatarFile(file);
  };

  // ✅ FIXED Password change
  const handlePasswordChange = (e) => {
    setPasswordData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ✅ Update profile
  const updateProfile = () => {
    const formData = new FormData();
    formData.append("name", editData.name);
    formData.append("email", editData.email);

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    setUpdatingSection("profile");
    dispatch(updateAdminProfile(formData));
  };

  // ✅ Update password
  const updatePassword = () => {
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setUpdatingSection("password");
    console.log(passwordData, "in update password 73");
    dispatch(updateAdminPassword(passwordData));
  };

  return (
    <main className="p-[10px] md:pl-[17rem] w-full">
      {/* Header */}
      <div className="flex-1 md:p-6 mb:pb-0">
        <Header />
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-gray-600 mb-6">Manage your Profile</p>
      </div>

      <div className="max-w-4xl md:px-4 py-8">
        {/* Profile Card */}
        <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 mb-10">
          <img
            src={user?.avatar?.url || defaultAvatar}
            alt={user?.name || "avatar"}
            className="w-32 h-32 rounded-full object-cover border"
          />
          <div>
            <p className="text-xl font-medium">Name: {user?.name}</p>
            <p className="text-md text-gray-600">Email: {user?.email}</p>
            <p className="text-sm text-blue-500">Role: {user?.role}</p>
          </div>
        </div>

        {/* Update Profile */}
        <div className="bg-white p-6 rounded-2xl shadow-md mb-10">
          <h3 className="text-xl font-semibold mb-4">Update Profile</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="name"
              value={editData.name}
              onChange={handleProfileChange}
              className="p-2 border rounded-md"
              placeholder="Your Name"
            />
            <input
              type="email"
              name="email"
              value={editData.email}
              onChange={handleProfileChange}
              className="p-2 border rounded-md"
              placeholder="Your email"
            />
            <input
              type="file"
              onChange={handleAvatarChange}
              className="p-2 border rounded-md col-span-1 md:col-span-2"
            />
          </div>

          <button
            onClick={updateProfile}
            disabled={loading}
            className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg"
          >
            {loading && updatingSection === "profile"
              ? "Updating..."
              : "Update Profile"}
          </button>
        </div>

        {/* Update Password */}
        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h3 className="text-xl font-semibold mb-4">Update Password</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              className="p-2 border rounded-md"
              placeholder="Current Password"
            />
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              className="p-2 border rounded-md"
              placeholder="New Password"
            />
            <input
              type="password"
              name="confirmNewPassword"
              value={passwordData.confirmNewPassword}
              onChange={handlePasswordChange}
              className="p-2 border rounded-md"
              placeholder="Confirm Password"
            />
          </div>

          <button
            onClick={updatePassword}
            disabled={loading}
            className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg"
          >
            {loading && updatingSection === "password"
              ? "Updating..."
              : "Update Password"}
          </button>
        </div>
      </div>
    </main>
  );
};

export default Profile;
