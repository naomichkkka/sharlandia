import { useState, useEffect, useCallback } from 'react';
import { fetchProducts as apiFetchProducts } from '../services/api';

const sortByIdAsc = (a, b) => Number(a?.id || 0) - Number(b?.id || 0);

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiFetchProducts();

      if (Array.isArray(data)) {
        const sortedProducts = [...data].sort(sortByIdAsc);
        setProducts(sortedProducts);
        const uniqueCategories = [...new Set(sortedProducts.map((p) => p.category).filter(Boolean))];
        setCategories(uniqueCategories);
      } else {
        setProducts([]);
        setCategories([]);
        setError(data?.error || 'Не удалось загрузить каталог');
      }
    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
      setError('Не удалось загрузить каталог. Попробуйте позже.');
      setProducts([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const getProductById = useCallback(async (id) => {
    const cached = products.find((p) => p.id === Number(id));
    if (cached) {
      return cached;
    }

    const { fetchProductById } = await import('../services/api');
    const data = await fetchProductById(id);
    return data?.error ? null : data;
  }, [products]);

  const filterByCategory = useCallback((category) => {
    if (!category) return products;
    return products.filter((p) => p.category === category);
  }, [products]);

  const getPopularProducts = useCallback(() => {
    return products.filter((p) => p.is_popular || p.popular || p.isPopular);
  }, [products]);

  return {
    products,
    categories,
    loading,
    error,
    reload: loadProducts,
    getProductById,
    filterByCategory,
    getPopularProducts
  };
};

export default useProducts;
