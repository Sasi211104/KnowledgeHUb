import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// ---- Auth ----
export const login = (email, password) =>
  api.post("/auth/login", { email, password });

// ---- Users ----
export const listUsers = () => api.get("/users");

// ---- Tasks ----
export const listTasks = (params = {}) => api.get("/tasks", { params });
export const createTask = (payload) => api.post("/tasks", payload);
export const updateTaskStatus = (id, status) =>
  api.patch(`/tasks/${id}`, { status });

// ---- Documents ----
export const listDocuments = () => api.get("/documents");
export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// ---- Search ----
export const searchDocuments = (query, top_k = 5) =>
  api.post("/search", { query, top_k });

// ---- Analytics ----
export const getAnalytics = () => api.get("/analytics");

// ---- Activity logs ----
export const listActivityLogs = () => api.get("/activity-logs");
