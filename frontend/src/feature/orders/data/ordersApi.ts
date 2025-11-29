import {
  equalTo,
  onValue,
  orderByChild,
  query,
  ref,
  type Unsubscribe,
} from "firebase/database";
import { db } from "../../../core/firebase/config";
import type { OrderRecord } from "../types";

export const subscribeToUserOrders = (
  userId: string,
  onData: (orders: OrderRecord[]) => void,
  onError?: (message: string) => void
): Unsubscribe => {
  const ordersQuery = query(
    ref(db, "orders"),
    orderByChild("userId"),
    equalTo(userId)
  );

  return onValue(
    ordersQuery,
    (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        onData([]);
        return;
      }

      const parsedOrders: OrderRecord[] = Object.keys(data).map((key) => {
        const entry = data[key];
        return {
          orderId: key,
          userId: entry.userId,
          productId: entry.productId,
          productTitle: entry.productTitle,
          productImage: entry.productImage,
          productPrice: entry.productPrice,
          quantity: entry.quantity,
          stock: entry.stock,
          amount: entry.amount,
          deliveryOption: entry.deliveryOption,
          deliveryOn: entry.deliveryOn,
          deliveryCost: entry.deliveryCost,
          isPaid: entry.isPaid,
          location: entry.location,
          status: entry.status,
          createdAt: typeof entry.createdAt === "number" ? entry.createdAt : 0,
        };
      });

      onData(parsedOrders);
    },
    (error) => {
      console.error("Error fetching orders:", error);
      onError?.("Failed to load orders. Please try again later.");
    }
  );
};
