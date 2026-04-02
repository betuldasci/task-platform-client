// API bağlantı ayarları
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5204/api",  // Backend portunu kontrol et
});

// Her isteğe otomatik JWT token ekle
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

// api bağlantısı token intercceptor.