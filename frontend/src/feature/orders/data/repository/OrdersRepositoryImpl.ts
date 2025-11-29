import type { OrdersRepository } from "../../domain/repository/OrdersRepository";
import type { OrderRecord } from "../../types";
import { subscribeToUserOrders } from "../ordersApi";

export class OrdersRepositoryImpl implements OrdersRepository {
  subscribeToOrders(
    userId: string,
    onData: (orders: OrderRecord[]) => void,
    onError?: (message: string) => void
  ): () => void {
    return subscribeToUserOrders(userId, onData, onError);
  }
}
