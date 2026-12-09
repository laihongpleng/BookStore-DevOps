
import axios from "axios";

const bookApi = axios.create({
  baseURL: "/api/books"
});

// Automatically attach Admin JWT token
bookApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default bookApi;
