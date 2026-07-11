import api from "./api";

// Cart
export const getCartApi = () => api.get("/cart");
export const addToCartApi = (data) => api.post("/cart", data);
export const updateCartItemApi = (itemId, quantity) =>
  api.put(`/cart/${itemId}`, { quantity });
export const removeFromCartApi = (itemId) => api.delete(`/cart/${itemId}`);
export const applyCouponApi = (code) => api.post("/cart/coupon", { code });
export const clearCartApi = () => api.delete("/cart");

// Wishlist
export const getWishlistApi = () => api.get("/wishlist");
export const toggleWishlistApi = (productId) => api.post(`/wishlist/${productId}`);

// Orders
export const createOrderApi = (data) => api.post("/orders", data);
export const getMyOrdersApi = () => api.get("/orders/my");
export const getOrderByIdApi = (id) => api.get(`/orders/${id}`);
export const cancelOrderApi = (id) => api.put(`/orders/${id}/cancel`);
export const getAllOrdersApi = (params) => api.get("/orders", { params });
export const updateOrderStatusApi = (id, data) => api.put(`/orders/${id}/status`, data);

// Reviews
export const getProductReviewsApi = (productId) => api.get(`/reviews/${productId}`);
export const createReviewApi = (productId, data) => api.post(`/reviews/${productId}`, data);
export const deleteReviewApi = (id) => api.delete(`/reviews/${id}`);

// Coupons (admin)
export const getCouponsApi = () => api.get("/coupons");
export const createCouponApi = (data) => api.post("/coupons", data);
export const deleteCouponApi = (id) => api.delete(`/coupons/${id}`);

// Admin
export const getAdminStatsApi = () => api.get("/admin/stats");
export const getSellerStatsApi = () => api.get("/admin/seller-stats");
export const getAllUsersApi = () => api.get("/admin/users");
export const toggleBlockUserApi = (id) => api.put(`/admin/users/${id}/block`);

// Notifications
export const getNotificationsApi = () => api.get("/notifications");
export const markAllReadApi = () => api.put("/notifications/read-all");
export const markReadApi = (id) => api.put(`/notifications/${id}/read`);
export const subscribeStockApi = (productId, email) => api.post(`/notifications/stock/${productId}`, { email });
export const checkStockSubscriptionApi = (productId) => api.get(`/notifications/stock/${productId}/status`);

// Coins
export const getCoinBalanceApi = () => api.get("/coins");
export const redeemCoinsApi = (coinsToRedeem) => api.post("/coins/redeem", { coinsToRedeem });
