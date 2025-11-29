import type { Product } from "../../../../core/types/product";

export interface ProductRepository {
  fetchProducts(): Promise<Product[]>;
  addProduct(
    product: {
      title: string;
      description: string;
      dimension: string;
      image: File;
      price: number;
      stock: number;
    },
    userId: string
  ): Promise<void>;
  updateProduct(
    productId: string,
    updates: {
      title: string;
      description: string;
      dimension: string;
      price: number;
      stock: number;
    },
    newImage?: File | null
  ): Promise<void>;
  fetchProductById(productId: string): Promise<Product | null>;
}
