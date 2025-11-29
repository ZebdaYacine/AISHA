import type { Product } from "../../../../core/types/product";
import type { ProductRepository } from "../../domain/repository/ProductRepository";
import {
  addProduct,
  fetchProductById,
  fetchProductsOnce,
  updateProduct,
} from "../productApi";

export class ProductRepositoryImpl implements ProductRepository {
  fetchProducts(): Promise<Product[]> {
    return fetchProductsOnce();
  }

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
  ): Promise<void> {
    return addProduct(product, userId);
  }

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
  ): Promise<void> {
    return updateProduct(productId, updates, newImage);
  }

  fetchProductById(productId: string): Promise<Product | null> {
    return fetchProductById(productId);
  }
}
