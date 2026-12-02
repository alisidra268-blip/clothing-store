import { useStore } from "../../context/StoreContext";
import { isOnSale } from "../../utils/format";
import { ProductGridSkeleton } from "../../components/shared/ProductGrid";
import HeroSlider from "../../features/home/HeroSlider";
import ServicePerks from "../../features/home/ServicePerks";
import CategoryTiles from "../../features/home/CategoryTiles";
import ProductRow from "../../features/home/ProductRow";
import PromoBanner from "../../features/home/PromoBanner";

export default function HomePage() {
  const { products, productsLoading } = useStore();

  const newArrivals = products.slice(0, 8);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const onSale = products.filter(isOnSale).slice(0, 4);

  return (
    <>
      <HeroSlider />
      <ServicePerks />

      {productsLoading ? (
        <div className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
          <ProductGridSkeleton count={4} />
        </div>
      ) : (
        <>
          <ProductRow title="New arrivals" subtitle="Fresh styles, just landed" products={newArrivals} linkTo="/collection" />
          <CategoryTiles />
          <ProductRow title="Featured picks" subtitle="Customer favourites" products={featured} linkTo="/collection" />
          <PromoBanner />
          <ProductRow title="On sale" subtitle="Great prices, while stock lasts" products={onSale} linkTo="/collection?sale=1" />
        </>
      )}
    </>
  );
}
