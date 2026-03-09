import axios from "axios";

export const axiosInstance = axios.create({
  baseURL:
    import.meta.env.MODE === "development"
      ? "https://store-omega-liart.vercel.app/"
      : "/",
  withCredentials: true,
});
