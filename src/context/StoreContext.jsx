import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_SETTINGS } from "../config/site";
import { subscribeProducts } from "../services/productService";
import { subscribeSettings } from "../services/settingsService";
import { formatPrice } from "../utils/format";

const StoreContext = createContext(null);

/** Public store data: products + store settings, kept live. */
export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeProducts(
        (list) => {
          setProducts(list);
          setProductsLoading(false);
        },
        (err) => {
          console.error(err);
          setError("Could not load products.");
          setProductsLoading(false);
        }
      ),
    []
  );

  useEffect(() => subscribeSettings(setSettings, (err) => console.error(err)), []);

  useEffect(() => {
    document.title = settings.storeName;
  }, [settings.storeName]);

  const value = useMemo(
    () => ({
      products,
      productsLoading,
      settings,
      error,
      price: (n) => formatPrice(n, settings.currency),
    }),
    [products, productsLoading, settings, error]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
