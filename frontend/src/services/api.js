const BASE_URL =
  process.env.REACT_APP_API_URL ||
  'http://localhost/diplom2026-main/backend/routes/api.php';

export const API_ROOT = BASE_URL.replace('/routes/api.php', '');

const handleResponse = async (res) => {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
};

const request = async (url, options = {}) => {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  return handleResponse(res);
};

const handleError = (err, context) => {
  console.error(`Ошибка в ${context}:`, err);
  return { error: err.message || 'network' };
};

export const fetchProducts = async () => {
  try {
    return await request(`${BASE_URL}?resource=products`);
  } catch (err) {
    return handleError(err, 'fetchProducts');
  }
};

export const fetchProductById = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=products&id=${encodeURIComponent(id)}`);
  } catch (err) {
    return handleError(err, 'fetchProductById');
  }
};

export const fetchCategories = async () => {
  try {
    return await request(`${BASE_URL}?resource=categories`);
  } catch (err) {
    return handleError(err, 'fetchCategories');
  }
};

export const createCategory = async (payload) => {
  try {
    return await request(`${BASE_URL}?resource=categories`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return handleError(err, 'createCategory');
  }
};

export const updateCategory = async (id, payload) => {
  try {
    return await request(`${BASE_URL}?resource=categories&id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return handleError(err, 'updateCategory');
  }
};

export const deleteCategory = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=categories&id=${id}`, {
      method: 'DELETE',
    });
  } catch (err) {
    return handleError(err, 'deleteCategory');
  }
};

export const login = async (email, password) => {
  try {
    return await request(`${BASE_URL}?resource=auth`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  } catch (err) {
    return handleError(err, 'login');
  }
};

export const register = async (name, email, password) => {
  try {
    return await request(`${BASE_URL}?resource=auth&action=register`, {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  } catch (err) {
    return handleError(err, 'register');
  }
};

export const logout = async () => {
  try {
    return await request(`${BASE_URL}?resource=auth&action=logout`, {
      method: 'POST',
    });
  } catch (err) {
    return handleError(err, 'logout');
  }
};

export const fetchCurrentUser = async () => {
  try {
    return await request(`${BASE_URL}?resource=auth&action=me`);
  } catch (err) {
    return handleError(err, 'fetchCurrentUser');
  }
};

export const updateProfile = async (payload) => {
  try {
    return await request(`${BASE_URL}?resource=auth&action=profile`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return handleError(err, 'updateProfile');
  }
};

export const createOrder = async (order) => {
  try {
    return await request(`${BASE_URL}?resource=orders`, {
      method: 'POST',
      body: JSON.stringify(order),
    });
  } catch (err) {
    return handleError(err, 'createOrder');
  }
};

export const fetchOrders = async (userId = null) => {
  try {
    const url = userId
      ? `${BASE_URL}?resource=orders&user_id=${userId}`
      : `${BASE_URL}?resource=orders`;
    return await request(url);
  } catch (err) {
    return handleError(err, 'fetchOrders');
  }
};

export const fetchOrderById = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=orders&id=${encodeURIComponent(id)}`);
  } catch (err) {
    return handleError(err, 'fetchOrderById');
  }
};

export const createProduct = async (productData) => {
  try {
    return await request(`${BASE_URL}?resource=products`, {
      method: 'POST',
      body: productData instanceof FormData ? productData : JSON.stringify(productData),
    });
  } catch (err) {
    return handleError(err, 'createProduct');
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const isFormData = productData instanceof FormData;
    return await request(
      isFormData
        ? `${BASE_URL}?resource=products&action=update&id=${id}`
        : `${BASE_URL}?resource=products&id=${id}`,
      {
        method: isFormData ? 'POST' : 'PUT',
        body: isFormData ? productData : JSON.stringify(productData),
      }
    );
  } catch (err) {
    return handleError(err, 'updateProduct');
  }
};

export const deleteProduct = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=products&id=${id}`, {
      method: 'DELETE',
    });
  } catch (err) {
    return handleError(err, 'deleteProduct');
  }
};

export const fetchAllOrders = async () => {
  try {
    return await request(`${BASE_URL}?resource=orders`);
  } catch (err) {
    return handleError(err, 'fetchAllOrders');
  }
};

export const updateOrderStatus = async (id, status) => {
  try {
    return await request(`${BASE_URL}?resource=orders&id=${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    return handleError(err, 'updateOrderStatus');
  }
};

export const deleteOrder = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=orders&id=${id}`, {
      method: 'DELETE',
    });
  } catch (err) {
    return handleError(err, 'deleteOrder');
  }
};

export const fetchAllUsers = async () => {
  try {
    return await request(`${BASE_URL}?resource=users`);
  } catch (err) {
    return handleError(err, 'fetchAllUsers');
  }
};

export const updateUser = async (id, userData) => {
  try {
    return await request(`${BASE_URL}?resource=users&id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  } catch (err) {
    return handleError(err, 'updateUser');
  }
};

export const deleteUser = async (id) => {
  try {
    return await request(`${BASE_URL}?resource=users&id=${id}`, {
      method: 'DELETE',
    });
  } catch (err) {
    return handleError(err, 'deleteUser');
  }
};
