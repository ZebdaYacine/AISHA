export type OrderStatus = "to_pay" | "to_ship" | "shipped" | "processed";
export type OrderTab = "all" | OrderStatus;

export interface OrderRecord {
  orderId: string;
  userId: string;
  productId?: string;
  productTitle?: string;
  productImage?: string;
  productPrice?: number;
  quantity?: number;
  stock?: number;
  amount?: number;
  deliveryOption?: string;
  deliveryOn?: string;
  deliveryCost?: number;
  isPaid?: boolean;
  location?: string;
  status?: OrderStatus;
  createdAt?: number;
}
