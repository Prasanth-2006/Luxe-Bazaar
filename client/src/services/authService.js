import api from "./api";

export const registerApi = (data) => api.post("/auth/register", data);
export const loginApi = (data) => api.post("/auth/login", data);
export const getMeApi = () => api.get("/auth/me");
export const updateProfileApi = (data) => api.put("/auth/profile", data);
export const changePasswordApi = (data) => api.put("/auth/change-password", data);
export const addAddressApi = (data) => api.post("/auth/address", data);
export const deleteAddressApi = (id) => api.delete(`/auth/address/${id}`);
