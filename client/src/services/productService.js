import api from "./api";

export const getProductsApi = (params) => api.get("/products", { params });
export const getProductBySlugApi = (slug) => api.get(`/products/${slug}`);
export const getCollectionApi = (type, limit = 8) =>
  api.get(`/products/collections/${type}`, { params: { limit } });
export const createProductApi = (data) => api.post("/products", data);
export const updateProductApi = (id, data) => api.put(`/products/${id}`, data);
export const deleteProductApi = (id) => api.delete(`/products/${id}`);

export const getCategoriesApi = () => api.get("/categories");
export const getBrandsApi = () => api.get("/brands");

export const uploadImagesApi = (formData) =>
  api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
