import type { Product } from "../../../core/types/product";
import { ProductRepositoryImpl } from "../data/repository/ProductRepositoryImpl";
import { ProductUseCase } from "../domain/usecase/ProductUseCase";

class StoreViewModel {
  private static useCase = new ProductUseCase(new ProductRepositoryImpl());

  static fetchProducts = (): Promise<Product[]> =>
    StoreViewModel.useCase.fetchProducts();

  static addProduct = async (
    product: {
      title: string;
      description: string;
      dimension: string;
      image: File;
      price: number;
      stock: number;
    },
    userId: string
  ) => {
    await StoreViewModel.useCase.addProduct(product, userId);
  };

  static updateProduct = async (
    productId: string,
    updates: {
      title: string;
      description: string;
      dimension: string;
      price: number;
      stock: number;
    },
    newImage?: File | null
  ) => {
    await StoreViewModel.useCase.updateProduct(productId, updates, newImage);
  };

  static fetchProductById = (productId: string): Promise<Product | null> => {
    return StoreViewModel.useCase.fetchProductById(productId);
  };
}

export default StoreViewModel;
