import type { Product } from "../../../../core/types/product";
import type { ProductRepository } from "../repository/ProductRepository";

export class ProductUseCase {
  constructor(private readonly repo: ProductRepository) {}

  fetchProducts(): Promise<Product[]> {
    return this.repo.fetchProducts();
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
    return this.repo.addProduct(product, userId);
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
    return this.repo.updateProduct(productId, updates, newImage);
  }

  fetchProductById(productId: string): Promise<Product | null> {
    return this.repo.fetchProductById(productId);
  }
}
