import { flaskAPI } from "./api";

export const registerUser = async (userData) => {
  const response = await flaskAPI.post("/api/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await flaskAPI.post("/api/auth/login", userData);
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};