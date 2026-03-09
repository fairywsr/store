import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "https://store-flame-kappa.vercel.app/",
  withCredentials: true,
});
