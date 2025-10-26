import axios from "axios";

const API_URL = "http://localhost:5000"; // Your backend URL

export const api = axios.create({
  baseURL: API_URL,
});

// Add token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});




import { User } from "../types/user";

export const registerUser = async (email: string, password: string, name: string) => {
  const res = await api.post<{ user: User; token: string }>("/auth/register", {
    email,
    password,
    name,
  });
  return res.data;
};

export const loginUser = async (email: string, password: string) => {
  const res = await api.post<{ user: User; token: string }>("/auth/login", {
    email,
    password,
  });
  return res.data;
};
