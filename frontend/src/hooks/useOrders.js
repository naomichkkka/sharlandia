import { useState, useCallback } from 'react';
import { createOrder as apiCreateOrder, fetchOrders as apiFetchOrders } from '../services/api';

const sortByIdAsc = (a, b) => Number(a?.id || 0) - Number(b?.id || 0);

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  const createOrder = useCallback(async (orderData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiCreateOrder(orderData);

      if (response?.ok) {
        const newOrder = response.order;
        setLastOrder(newOrder);
        setOrders((prev) => [...prev, newOrder].sort(sortByIdAsc));
        return { success: true, order: newOrder };
      }

      const errorMsg = response?.error || 'Не удалось создать заказ';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } catch (err) {
      console.error('Ошибка создания заказа:', err);
      setError('Ошибка соединения. Заказ не был создан.');
      return { success: false, error: 'network' };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiFetchOrders();

      if (Array.isArray(response)) {
        setOrders([...response].sort(sortByIdAsc));
      } else {
        setOrders([]);
        setError(response?.error || 'Не удалось загрузить историю заказов');
      }
    } catch (err) {
      console.error('Ошибка загрузки заказов:', err);
      setError('Не удалось загрузить историю заказов');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const getOrderById = useCallback((id) => {
    return orders.find((o) => o.id === Number(id)) || null;
  }, [orders]);

  const clearLastOrder = useCallback(() => {
    setLastOrder(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    orders,
    lastOrder,
    loading,
    error,
    createOrder,
    fetchOrders,
    getOrderById,
    clearLastOrder,
    clearError
  };
};

export default useOrders;
