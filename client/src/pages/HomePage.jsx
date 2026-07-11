import { useEffect, useState } from "react";
import Hero from "../components/home/Hero";
import CategoryGrid from "../components/home/CategoryGrid";
import ProductSection from "../components/home/ProductSection";
import { ReviewsSection, NewsletterSection } from "../components/home/ExtraSections";
import RecentlyViewed from "../components/product/RecentlyViewed";
import QuickViewModal from "../components/product/QuickViewModal";
import FlashSaleBanner from "../components/home/FlashSaleBanner";
import { getCollectionApi, getCategoriesApi } from "../services/productService";

const SkeletonGrid = () => (
  <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
    <div className="h-6 w-40 bg-secondary/20 rounded-full mb-4 animate-pulse" />
    <div className="h-10 w-64 bg-primary/10 rounded-full mb-8 animate-pulse" />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-80 bg-white/60 rounded-luxe animate-pulse" />
      ))}
    </div>
  </div>
);

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState({
    featured: [], trending: [], bestsellers: [], newArrivals: [], flashSale: [],
  });
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, featured, trending, bestsellers, newArrivals, flashSale] =
          await Promise.all([
            getCategoriesApi(),
            getCollectionApi("featured", 4),
            getCollectionApi("trending", 4),
            getCollectionApi("bestsellers", 8),
            getCollectionApi("new-arrivals", 4),
            getCollectionApi("flash-sale", 4),
          ]);
        setCategories(cats.data.categories);
        setCollections({
          featured: featured.data.products,
          trending: trending.data.products,
          bestsellers: bestsellers.data.products,
          newArrivals: newArrivals.data.products,
          flashSale: flashSale.data.products,
        });
      } catch (err) {
        console.error("HomePage fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <Hero />
      <CategoryGrid categories={categories} />

      {loading ? (
        <>
          <SkeletonGrid />
          <SkeletonGrid />
        </>
      ) : (
        <>
          <ProductSection
            title="Featured Collections"
            subtitle="Hand-Picked"
            products={collections.featured}
            viewAllLink="/shop"
            onQuickView={setQuickViewProduct}
          />
          <ProductSection
            title="Trending Now"
            subtitle="What's Hot"
            products={collections.trending}
            viewAllLink="/shop"
            onQuickView={setQuickViewProduct}
          />
          <FlashSaleBanner />
          <ProductSection
            title="Flash Sale"
            subtitle="Limited Time"
            products={collections.flashSale}
            viewAllLink="/shop"
            onQuickView={setQuickViewProduct}
          />
          <ProductSection
            title="Best Sellers"
            subtitle="Customer Favorites"
            products={collections.bestsellers}
            viewAllLink="/shop"
            onQuickView={setQuickViewProduct}
          />
          <ProductSection
            title="New Arrivals"
            subtitle="Just Dropped"
            products={collections.newArrivals}
            viewAllLink="/shop"
            onQuickView={setQuickViewProduct}
          />
        </>
      )}

      <ReviewsSection />
      <NewsletterSection />
      <RecentlyViewed />
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

export default HomePage;
