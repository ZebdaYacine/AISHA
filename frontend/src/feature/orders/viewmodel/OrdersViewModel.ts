import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../core/hooks/useAuth";
import type { OrderRecord, OrderStatus, OrderTab } from "../types";
import { OrdersUseCase } from "../domain/usecase/OrdersUseCase";
import { OrdersRepositoryImpl } from "../data/repository/OrdersRepositoryImpl";

export const deriveStatus = (order: OrderRecord): OrderStatus => {
  if (order.status) {
    return order.status;
  }

  if (!order.isPaid) {
    return "to_pay";
  }

  if (order.isPaid && order.deliveryOption === "home") {
    return "to_ship";
  }

  return "processed";
};

export const formatCurrency = (value?: number) => {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  return `${amount.toLocaleString()} DZD`;
};

export const formatDate = (timestamp?: number) => {
  if (!timestamp) return "--";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return "--";
  }
  return date.toLocaleString();
};

export function useOrdersViewModel() {
  const { user, isLoggedIn } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<OrderTab>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const useCase = useMemo(
    () => new OrdersUseCase(new OrdersRepositoryImpl()),
    []
  );

  useEffect(() => {
    if (!user?.uid) {
      setOrders([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = useCase.subscribeToOrders(user.uid, (incomingOrders) => {
      const sortedOrders = incomingOrders.sort(
        (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
      );
      setOrders(sortedOrders);
      setLoading(false);
    }, (message) => {
      setError(message);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [useCase, user?.uid]);

  const statusCounts = useMemo(() => {
    const counts: Record<OrderTab, number> = {
      all: orders.length,
      to_pay: 0,
      to_ship: 0,
      shipped: 0,
      processed: 0,
    };

    orders.forEach((order) => {
      const status = deriveStatus(order);
      counts[status] += 1;
    });

    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const normalizedSearch = searchTerm.trim().toLowerCase();
      const matchesSearch = normalizedSearch
        ? order.orderId.toLowerCase().includes(normalizedSearch) ||
          (order.productTitle ?? "").toLowerCase().includes(normalizedSearch)
        : true;

      const status = deriveStatus(order);
      const matchesStatus =
        selectedTab === "all" ? true : status === selectedTab;

      return matchesSearch && matchesStatus;
    });
  }, [orders, selectedTab, searchTerm]);

  return {
    isLoggedIn,
    loading,
    error,
    statusCounts,
    filteredOrders,
    selectedTab,
    setSelectedTab,
    searchTerm,
    setSearchTerm,
  };
}
