const KEY = "luxe_recently_viewed";
const MAX = 8;

export const addRecentlyViewed = (product) => {
  try {
    const existing = getRecentlyViewed().filter((p) => p._id !== product._id);
    const updated = [
      {
        _id: product._id,
        title: product.title,
        slug: product.slug,
        images: product.images,
        price: product.price,
        discountPrice: product.discountPrice,
        discountPercent: product.discountPercent,
        category: product.category,
        ratingsAverage: product.ratingsAverage,
        ratingsCount: product.ratingsCount,
        stock: product.stock,
        badge: product.badge,
      },
      ...existing,
    ].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch (_) {}
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (_) {
    return [];
  }
};

export const clearRecentlyViewed = () => {
  localStorage.removeItem(KEY);
};
