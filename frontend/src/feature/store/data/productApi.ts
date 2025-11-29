import {
  child,
  get,
  onValue,
  push,
  ref as databaseRef,
  set,
  update,
  type Unsubscribe,
} from "firebase/database";
import { db } from "../../../core/firebase/config";
import type { Product } from "../../../core/types/product";

const UPLOAD_ENDPOINT = import.meta.env.PROD
  ? import.meta.env.VITE_UPLOAD_ENDPOINT_PROD
  : import.meta.env.VITE_UPLOAD_ENDPOINT_TEST;

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to convert file to base64"));
        return;
      }
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Failed to read file"));
    };
    reader.readAsDataURL(file);
  });
};

const uploadImage = async (file: File): Promise<string> => {
  const fileData = await fileToBase64(file);

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      file_data: fileData,
      file_name: file.name,
    }),
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  const data = await response.json();
  const uploadedImagePath = data?.file_url ?? data?.url ?? data?.path;

  if (!uploadedImagePath) {
    throw new Error("Upload response missing image path");
  }

  return uploadedImagePath;
};

export const subscribeToProducts = (
  onData: (products: Product[]) => void,
  onError?: (message: string) => void,
  path = "products"
): Unsubscribe => {
  const productsRef = databaseRef(db, path);

  return onValue(
    productsRef,
    (snapshot) => {
      try {
        const data = snapshot.val();
        if (!data) {
          onData([]);
          return;
        }

        const products: Product[] = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
          dimension: data[key].dimension ?? "",
          image: `${data[key].image}`,
        }));

        onData(products);
      } catch (error) {
        console.error("Failed to parse products:", error);
        onError?.("Failed to parse products data.");
      }
    },
    (error) => {
      console.error("Failed to fetch products:", error);
      onError?.("Failed to fetch products.");
    }
  );
};

export const fetchProductsOnce = async (path = "products") => {
  const productsDbRef = databaseRef(db, path);
  const snapshot = await get(productsDbRef);
  const data = snapshot.val();
  if (!data) return [];

  return Object.keys(data).map((key) => ({
    id: key,
    ...data[key],
    dimension: data[key].dimension ?? "",
    image: `${data[key].image}`,
  })) as Product[];
};

export const addProduct = async (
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
  const uploadedImagePath = await uploadImage(product.image);

  const newProductData = {
    title: product.title,
    description: product.description,
    dimension: product.dimension,
    image: uploadedImagePath,
    userId,
    price: product.price,
    stock: product.stock,
  };

  const productsDbRef = databaseRef(db, "products");
  const newProductRef = push(productsDbRef);
  await set(newProductRef, newProductData);
};

export const updateProduct = async (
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
  const imageUrl = newImage ? await uploadImage(newImage) : "";

  const productRef = databaseRef(db, `products/${productId}`);
  const finalUpdates = { ...updates, ...(imageUrl && { image: imageUrl }) };
  await update(productRef, finalUpdates);
};

export const fetchProductById = async (
  productId: string
): Promise<Product | null> => {
  const productRef = child(databaseRef(db), `products/${productId}`);
  const snapshot = await get(productRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.val();
  return {
    id: snapshot.key!,
    ...data,
    dimension: data.dimension ?? "",
    image: `${data.image}`,
  } as Product;
};
