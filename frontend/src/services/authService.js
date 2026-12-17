
import axios from "axios";
import { API_BASE } from "../utils/userUtils";

const API = axios.create({
  baseURL: `${API_BASE}/auth`,
});

export const sendSignupOtp = async (userData) => {
  const response = await API.post("/send-otp", userData);
  return response.data;
};

export const registerUser = async (userData) => {
  const response = await API.post("/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await API.post("/login", userData);
  return response.data;
};
