import type { OrderRecord } from "../../types";

export interface OrdersRepository {
  subscribeToOrders(
    userId: string,
    onData: (orders: OrderRecord[]) => void,
    onError?: (message: string) => void
  ): () => void;
}
