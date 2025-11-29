import { useEffect, useState } from "react";
import type { Product } from "../types/product";
import { subscribeToProducts } from "../../feature/store/data/productApi";

type UseProductsResult = {
  products: Product[];
  isLoading: boolean;
  error: string | null;
};

export function useProducts(path = "products"): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    const unsubscribe = subscribeToProducts(
      (incoming) => {
        setProducts(incoming);
        setError(null);
        setIsLoading(false);
      },
      (message) => {
        setError(message);
        setIsLoading(false);
      },
      path
    );

    return () => {
      unsubscribe();
    };
  }, [path]);

  return { products, isLoading, error };
}
