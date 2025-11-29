import type { OrderRecord } from "../../types";
import type { OrdersRepository } from "../repository/OrdersRepository";

export class OrdersUseCase {
  constructor(private readonly repo: OrdersRepository) {}

  subscribeToOrders(
    userId: string,
    onData: (orders: OrderRecord[]) => void,
    onError?: (message: string) => void
  ): () => void {
    return this.repo.subscribeToOrders(userId, onData, onError);
  }
}
