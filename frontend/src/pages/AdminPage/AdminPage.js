import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useProducts } from '../../hooks/useProducts';
import { useToast } from '../../context/ToastContext';
import {
  API_ROOT,
  createCategory,
  createProduct as apiCreateProduct,
  deleteCategory as apiDeleteCategory,
  deleteProduct as apiDeleteProduct,
  deleteUser,
  fetchAllOrders,
  fetchAllUsers,
  fetchCategories,
  updateCategory,
  updateOrderStatus,
  updateProduct as apiUpdateProduct,
  updateUser,
} from '../../services/api';

const ORDER_STATUSES = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'processing', label: 'В обработке' },
  { value: 'completed', label: 'Выполнен' },
  { value: 'cancelled', label: 'Отменён' },
];

const USER_ROLES = [
  { value: 'user', label: 'Пользователь' },
  { value: 'manager', label: 'Менеджер' },
  { value: 'admin', label: 'Админ' },
];

const STATUS_LABELS = ORDER_STATUSES.reduce((acc, status) => {
  acc[status.value] = status.label;
  return acc;
}, {});

const sortByIdAsc = (a, b) => Number(a?.id || 0) - Number(b?.id || 0);
const formatPrice = (value) => `${Number(value || 0).toLocaleString('ru-RU')} ₽`;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—';

const formatOrderContact = (order) => order.customer_phone || order.user_phone || '—';
const formatOrderAddress = (order) => order.delivery_address || '—';

const AdminPage = () => {
  const { isAuthenticated, isAdmin, isManager, isLoading: authLoading } = useAuth();
  const { products, loading: productsLoading, reload } = useProducts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('products');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    category_id: '',
    description: '',
    is_popular: false,
    image: null,
  });
  const [categoryForm, setCategoryForm] = useState({ name: '' });
  const [previewUrl, setPreviewUrl] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [categoryFormLoading, setCategoryFormLoading] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || (!isAdmin && !isManager))) {
      navigate('/');
    }
  }, [authLoading, isAuthenticated, isAdmin, isManager, navigate]);

  const loadCategories = async () => {
    const data = await fetchCategories();
    if (Array.isArray(data)) {
      setCategoryOptions([...data].sort(sortByIdAsc));
    }
  };

  useEffect(() => {
    loadCategories().catch((error) => {
      console.error('Ошибка загрузки категорий:', error);
    });
  }, []);

  useEffect(() => {
    if (activeSection === 'orders') {
      setOrdersLoading(true);
      fetchAllOrders()
        .then((data) => {
          if (Array.isArray(data)) {
            setOrders([...data].sort(sortByIdAsc));
          }
        })
        .finally(() => setOrdersLoading(false));
    }

    if (activeSection === 'users' && isAdmin) {
      setUsersLoading(true);
      fetchAllUsers()
        .then((data) => {
          if (Array.isArray(data)) {
            setUsers([...data].sort(sortByIdAsc));
          }
        })
        .finally(() => setUsersLoading(false));
    }
  }, [activeSection, isAdmin]);

  useEffect(
    () => () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    },
    [previewUrl]
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (productSearchQuery.trim()) {
      const query = productSearchQuery.toLowerCase();
      result = result.filter(
        (product) =>
          product.name?.toLowerCase().includes(query) ||
          product.category?.toLowerCase().includes(query)
      );
    }

    return result.sort(sortByIdAsc);
  }, [products, productSearchQuery]);

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (orderStatusFilter !== 'all') {
      result = result.filter((order) => order.status === orderStatusFilter);
    }

    if (orderSearchQuery.trim()) {
      const query = orderSearchQuery.toLowerCase();
      result = result.filter((order) => {
        const customer = order.customer_name || order.user_name || '';
        const phone = order.customer_phone || order.user_phone || '';
        return (
          String(order.id).includes(query) ||
          customer.toLowerCase().includes(query) ||
          phone.toLowerCase().includes(query)
        );
      });
    }

    return result.sort(sortByIdAsc);
  }, [orders, orderSearchQuery, orderStatusFilter]);

  const filteredCategories = useMemo(() => {
    let result = [...categoryOptions];

    if (categorySearchQuery.trim()) {
      const query = categorySearchQuery.toLowerCase();
      result = result.filter((category) => category.name?.toLowerCase().includes(query));
    }

    return result.sort(sortByIdAsc);
  }, [categoryOptions, categorySearchQuery]);

  const resetProductForm = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      price: '',
      category_id: '',
      description: '',
      is_popular: false,
      image: null,
    });
    setPreviewUrl('');
  };

  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCategoryForm({ name: '' });
  };

  const openProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name || '',
        price: product.price || '',
        category_id: product.category_id ? String(product.category_id) : '',
        description: product.description || '',
        is_popular: Number(product.is_popular) === 1,
        image: null,
      });
      setPreviewUrl(product.image_path ? `${API_ROOT}/uploads/products/${product.image_path}` : '');
    } else {
      resetProductForm();
    }

    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setIsProductModalOpen(false);
    resetProductForm();
  };

  const openCategoryModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({ name: category.name || '' });
    } else {
      resetCategoryForm();
    }

    setIsCategoryModalOpen(true);
  };

  const closeCategoryModal = () => {
    setIsCategoryModalOpen(false);
    resetCategoryForm();
  };

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setIsOrderModalOpen(true);
  };

  const closeOrderModal = () => {
    setSelectedOrder(null);
    setIsOrderModalOpen(false);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setProductForm((prev) => ({ ...prev, image: file }));

    if (previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      return;
    }

    if (editingProduct?.image_path) {
      setPreviewUrl(`${API_ROOT}/uploads/products/${editingProduct.image_path}`);
      return;
    }

    setPreviewUrl('');
  };

  const buildProductPayload = () => {
    const payload = new FormData();
    payload.append('name', productForm.name.trim());
    payload.append('price', String(Number(productForm.price)));
    payload.append('category_id', productForm.category_id || '');
    payload.append('description', productForm.description.trim());
    payload.append('is_popular', productForm.is_popular ? '1' : '0');

    if (productForm.image) {
      payload.append('image', productForm.image);
    }

    return payload;
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();

    if (!productForm.name.trim() || !productForm.price || !productForm.category_id) {
      showToast('Заполните название, цену и категорию товара.', { type: 'error' });
      return;
    }

    setFormLoading(true);

    try {
      const payload = buildProductPayload();
      const result = editingProduct
        ? await apiUpdateProduct(editingProduct.id, payload)
        : await apiCreateProduct(payload);

      if (result && !result.error) {
        showToast(editingProduct ? 'Товар обновлён.' : 'Товар создан.', { type: 'success' });
        closeProductModal();
        reload();
      } else {
        showToast(result?.error || 'Не удалось сохранить товар.', { type: 'error' });
      }
    } catch (error) {
      console.error('Ошибка сохранения товара:', error);
      showToast('Произошла ошибка при сохранении товара.', { type: 'error' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();

    if (!categoryForm.name.trim()) {
      showToast('Введите название категории.', { type: 'error' });
      return;
    }

    setCategoryFormLoading(true);

    try {
      const result = editingCategory
        ? await updateCategory(editingCategory.id, { name: categoryForm.name.trim() })
        : await createCategory({ name: categoryForm.name.trim() });

      if (result && !result.error) {
        showToast(editingCategory ? 'Категория обновлена.' : 'Категория создана.', { type: 'success' });
        await loadCategories();
        closeCategoryModal();
      } else {
        showToast(result?.error || 'Не удалось сохранить категорию.', { type: 'error' });
      }
    } catch (error) {
      console.error('Ошибка сохранения категории:', error);
      showToast('Произошла ошибка при сохранении категории.', { type: 'error' });
    } finally {
      setCategoryFormLoading(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Удалить товар "${product.name}"?`)) {
      return;
    }

    const result = await apiDeleteProduct(product.id);
    if (result && !result.error) {
      showToast('Товар удалён.', { type: 'success' });
      reload();
      return;
    }

    showToast(result?.error || 'Не удалось удалить товар.', { type: 'error' });
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Удалить категорию "${category.name}"?`)) {
      return;
    }

    const result = await apiDeleteCategory(category.id);
    if (result && !result.error) {
      showToast('Категория удалена.', { type: 'success' });
      await loadCategories();
      return;
    }

    showToast(result?.error || 'Не удалось удалить категорию.', { type: 'error' });
  };

  const togglePopular = async (product) => {
    const result = await apiUpdateProduct(product.id, {
      is_popular: Number(product.is_popular) ? 0 : 1,
    });

    if (result && !result.error) {
      showToast('Статус товара обновлён.', { type: 'success' });
      reload();
      return;
    }

    showToast(result?.error || 'Не удалось обновить статус товара.', { type: 'error' });
  };

  const handleOrderStatusChange = async (orderId, status) => {
    const result = await updateOrderStatus(orderId, status);
    if (result && !result.error) {
      setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
      setSelectedOrder((prev) => (prev && prev.id === orderId ? { ...prev, status } : prev));
      showToast('Статус заказа обновлён.', { type: 'success' });
      return;
    }

    showToast(result?.error || 'Не удалось обновить статус заказа.', { type: 'error' });
  };

  const handleUserRoleChange = async (userId, role) => {
    const result = await updateUser(userId, { role });
    if (result && !result.error) {
      setUsers((prev) => prev.map((user) => (user.id === userId ? { ...user, role } : user)));
      showToast('Роль пользователя обновлена.', { type: 'success' });
      return;
    }

    showToast(result?.error || 'Не удалось обновить роль пользователя.', { type: 'error' });
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Удалить пользователя "${user.name}"?`)) {
      return;
    }

    const result = await deleteUser(user.id);
    if (result && !result.error) {
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      showToast('Пользователь удалён.', { type: 'success' });
      return;
    }

    showToast(result?.error || 'Не удалось удалить пользователя.', { type: 'error' });
  };

  if (authLoading || productsLoading) {
    return (
      <div className="page admin-page">
        <div className="admin-page__loading">
          <div className="loading-spinner"></div>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (!isAdmin && !isManager)) {
    return null;
  }

  const availableSections = isAdmin
    ? ['products', 'categories', 'orders', 'users']
    : ['products', 'categories', 'orders'];

  return (
    <div className="page admin-page">
      <header className="page__header">
        <div>
          <h2 className="page__title">{isAdmin ? 'Админ-панель' : 'Панель менеджера'}</h2>
          <p className="page__subtitle">
            {isAdmin
              ? 'Управляйте товарами, категориями, заказами и пользователями из одного кабинета.'
              : 'Работайте с товарами, категориями и заказами в одном месте.'}
          </p>
        </div>
      </header>

      <div className="admin-page__layout">
        <aside className="admin-sidebar">
          <h3 className="admin-sidebar__title">Разделы</h3>
          <ul className="admin-sidebar__menu">
            {availableSections.includes('products') && (
              <li
                className={`admin-sidebar__item ${activeSection === 'products' ? 'admin-sidebar__item--active' : ''}`}
                onClick={() => setActiveSection('products')}
              >
                Товары
              </li>
            )}
            {availableSections.includes('categories') && (
              <li
                className={`admin-sidebar__item ${activeSection === 'categories' ? 'admin-sidebar__item--active' : ''}`}
                onClick={() => setActiveSection('categories')}
              >
                Категории
              </li>
            )}
            {availableSections.includes('orders') && (
              <li
                className={`admin-sidebar__item ${activeSection === 'orders' ? 'admin-sidebar__item--active' : ''}`}
                onClick={() => setActiveSection('orders')}
              >
                Заказы
              </li>
            )}
            {availableSections.includes('users') && (
              <li
                className={`admin-sidebar__item ${activeSection === 'users' ? 'admin-sidebar__item--active' : ''}`}
                onClick={() => setActiveSection('users')}
              >
                Пользователи
              </li>
            )}
          </ul>
        </aside>

        <section className="admin-main">
          {activeSection === 'products' && (
            <>
              <div className="admin-main__toolbar">
                <div className="admin-search">
                  <input
                    type="text"
                    className="input admin-search__input"
                    placeholder="Поиск по названию или категории..."
                    value={productSearchQuery}
                    onChange={(event) => setProductSearchQuery(event.target.value)}
                  />
                </div>
                <div className="admin-actions">
                  <button type="button" className="btn btn--primary" onClick={() => openProductModal()}>
                    + Добавить товар
                  </button>
                </div>
              </div>

              <div className="admin-table">
                <div className="admin-table__header admin-table__header--products">
                  <span className="admin-table__col admin-table__col--id">ID</span>
                  <span className="admin-table__col admin-table__col--name">Название</span>
                  <span className="admin-table__col admin-table__col--category">Категория</span>
                  <span className="admin-table__col admin-table__col--price">Цена</span>
                  <span className="admin-table__col admin-table__col--status">Статус</span>
                  <span className="admin-table__col admin-table__col--actions">Действия</span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="admin-table__empty">
                    {productSearchQuery ? 'По запросу ничего не найдено.' : 'Товаров пока нет.'}
                  </div>
                ) : (
                  filteredProducts.map((product) => (
                    <div key={product.id} className="admin-table__row admin-table__row--products">
                      <span className="admin-table__col admin-table__col--id">{product.id}</span>
                      <span className="admin-table__col admin-table__col--name">{product.name}</span>
                      <span className="admin-table__col admin-table__col--category">{product.category || '—'}</span>
                      <span className="admin-table__col admin-table__col--price">{formatPrice(product.price)}</span>
                      <span className="admin-table__col admin-table__col--status">
                        <button
                          className={`admin-status-btn ${Number(product.is_popular) ? 'admin-status-btn--active' : ''}`}
                          onClick={() => togglePopular(product)}
                        >
                          {Number(product.is_popular) ? 'Популярный' : 'Обычный'}
                        </button>
                      </span>
                      <span className="admin-table__col admin-table__col--actions">
                        <button className="btn btn--ghost btn--sm" onClick={() => openProductModal(product)}>
                          Изменить
                        </button>
                        {isAdmin && (
                          <button className="btn btn--ghost btn--sm admin-btn--danger" onClick={() => handleDeleteProduct(product)}>
                            Удалить
                          </button>
                        )}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeSection === 'categories' && (
            <>
              <div className="admin-main__toolbar">
                <div className="admin-search">
                  <input
                    type="text"
                    className="input admin-search__input"
                    placeholder="Поиск категории..."
                    value={categorySearchQuery}
                    onChange={(event) => setCategorySearchQuery(event.target.value)}
                  />
                </div>
                <div className="admin-actions">
                  <button type="button" className="btn btn--primary" onClick={() => openCategoryModal()}>
                    + Добавить категорию
                  </button>
                </div>
              </div>

              <div className="admin-table">
                <div className="admin-table__header" style={{ gridTemplateColumns: '100px minmax(260px, 1fr) minmax(220px, 0.9fr)' }}>
                  <span>ID</span>
                  <span>Название</span>
                  <span>Действия</span>
                </div>

                {filteredCategories.length === 0 ? (
                  <div className="admin-table__empty">
                    {categorySearchQuery ? 'Категории не найдены.' : 'Категорий пока нет.'}
                  </div>
                ) : (
                  filteredCategories.map((category) => (
                    <div key={category.id} className="admin-table__row" style={{ gridTemplateColumns: '100px minmax(260px, 1fr) minmax(220px, 0.9fr)' }}>
                      <span>{category.id}</span>
                      <span>{category.name}</span>
                      <span className="admin-table__col admin-table__col--actions">
                        <button className="btn btn--ghost btn--sm" onClick={() => openCategoryModal(category)}>
                          Изменить
                        </button>
                        {isAdmin && (
                          <button className="btn btn--ghost btn--sm admin-btn--danger" onClick={() => handleDeleteCategory(category)}>
                            Удалить
                          </button>
                        )}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeSection === 'orders' && (
            <div className="admin-orders">
              <div className="admin-main__toolbar">
                <div className="admin-search" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="input admin-search__input"
                    placeholder="Поиск по номеру, клиенту или телефону..."
                    value={orderSearchQuery}
                    onChange={(event) => setOrderSearchQuery(event.target.value)}
                  />
                  <select className="input" value={orderStatusFilter} onChange={(event) => setOrderStatusFilter(event.target.value)}>
                    <option value="all">Все статусы</option>
                    {ORDER_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {ordersLoading ? (
                <div className="admin-page__loading">
                  <div className="loading-spinner"></div>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="admin-table__empty">
                  {orderSearchQuery || orderStatusFilter !== 'all' ? 'Заказы по выбранным условиям не найдены.' : 'Заказов пока нет.'}
                </div>
              ) : (
                <div className="admin-table">
                  <div className="admin-table__header admin-table__header--orders">
                    <span>ID</span>
                    <span>Дата</span>
                    <span>Клиент</span>
                    <span>Доставка</span>
                    <span>Сумма</span>
                    <span>Статус</span>
                    <span>Действия</span>
                  </div>
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="admin-table__row admin-table__row--orders">
                      <span>#{order.id}</span>
                      <span>{formatDate(order.created_at)}</span>
                      <span className="admin-table__col admin-table__col--order-client">
                        <strong>{order.customer_name || order.user_name || 'Гость'}</strong>
                        <small>{formatOrderContact(order)}</small>
                        <small>{order.customer_email || order.user_email || '—'}</small>
                      </span>
                      <span className="admin-table__col admin-table__col--order-delivery">
                        <strong>{formatOrderAddress(order)}</strong>
                        <small>{order.delivery_method || 'Способ доставки не указан'}</small>
                        <small>{order.payment_method || 'Способ оплаты не указан'}</small>
                      </span>
                      <span>{formatPrice(order.total)}</span>
                      <span>
                        <span className={`status-badge status-badge--${order.status}`}>
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </span>
                      <span className="admin-table__col admin-table__col--order-actions">
                        <button className="btn btn--ghost btn--sm" onClick={() => openOrderModal(order)}>
                          Подробнее
                        </button>
                        <select
                          className="input"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          value={order.status}
                          onChange={(event) => handleOrderStatusChange(order.id, event.target.value)}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'users' && isAdmin && (
            <div className="admin-users">
              <h3>Управление пользователями</h3>
              {usersLoading ? (
                <div className="admin-page__loading">
                  <div className="loading-spinner"></div>
                </div>
              ) : users.length === 0 ? (
                <p>Пользователей пока нет.</p>
              ) : (
                <div className="admin-table">
                  <div className="admin-table__header">
                    <span>ID</span>
                    <span>Имя</span>
                    <span>Эл. почта</span>
                    <span>Телефон</span>
                    <span>Роль</span>
                    <span>Действия</span>
                  </div>
                  {users.map((user) => (
                    <div key={user.id} className="admin-table__row">
                      <span>{user.id}</span>
                      <span>{user.name}</span>
                      <span>{user.email}</span>
                      <span>{user.phone || '—'}</span>
                      <span>
                        <select
                          className="input"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          value={user.role}
                          onChange={(event) => handleUserRoleChange(user.id, event.target.value)}
                        >
                          {USER_ROLES.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.label}
                            </option>
                          ))}
                        </select>
                      </span>
                      <span>
                        {user.role !== 'admin' && (
                          <button className="btn btn--ghost btn--sm admin-btn--danger" onClick={() => handleDeleteUser(user)}>
                            Удалить
                          </button>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {isProductModalOpen && (
        <div className="modal-overlay" onClick={closeProductModal}>
          <div className="modal modal--product" onClick={(event) => event.stopPropagation()}>
            <div className="modal__header">
              <h3>{editingProduct ? 'Редактирование товара' : 'Добавление товара'}</h3>
              <button className="modal__close" onClick={closeProductModal}>
                ×
              </button>
            </div>
            <form className="modal__form" onSubmit={handleProductSubmit}>
              <div className="modal__body">
                <div className="form-field">
                  <label htmlFor="product-name">Название</label>
                  <input id="product-name" type="text" className="input" value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required />
                </div>
                <div className="form-field">
                  <label htmlFor="product-price">Цена (₽)</label>
                  <input id="product-price" type="number" className="input" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required min="0" />
                </div>
                <div className="form-field">
                  <label htmlFor="product-category">Категория</label>
                  <select id="product-category" className="input" value={productForm.category_id} onChange={(event) => setProductForm({ ...productForm, category_id: event.target.value })} required>
                    <option value="">Выберите категорию</option>
                    {categoryOptions.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="product-image">Изображение</label>
                  <input id="product-image" type="file" className="input" accept=".jpg,.jpeg,.png,.webp,.svg" onChange={handleImageChange} />
                  <small style={{ display: 'block', marginTop: '8px', color: '#7b6a5f' }}>
                    Поддерживаются JPG, PNG, WEBP и SVG до 5 МБ.
                  </small>
                  {previewUrl && (
                    <div style={{ marginTop: '12px' }}>
                      <img
                        src={previewUrl}
                        alt="Превью товара"
                        style={{
                          width: '120px',
                          height: '120px',
                          objectFit: 'cover',
                          borderRadius: '16px',
                          border: '1px solid #e9d8cb',
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="product-description">Описание</label>
                  <textarea id="product-description" className="input" rows="3" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} />
                </div>
                <div className="form-field form-field--checkbox">
                  <label>
                    <input type="checkbox" checked={productForm.is_popular} onChange={(event) => setProductForm({ ...productForm, is_popular: event.target.checked })} />
                    Популярный товар
                  </label>
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={closeProductModal}>
                  Отмена
                </button>
                <button type="submit" className="btn btn--primary" disabled={formLoading}>
                  {formLoading ? 'Сохранение...' : editingProduct ? 'Сохранить' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCategoryModalOpen && (
        <div className="modal-overlay" onClick={closeCategoryModal}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal__header">
              <h3>{editingCategory ? 'Редактирование категории' : 'Добавление категории'}</h3>
              <button className="modal__close" onClick={closeCategoryModal}>
                ×
              </button>
            </div>
            <form onSubmit={handleCategorySubmit}>
              <div className="modal__body">
                <div className="form-field">
                  <label htmlFor="category-name">Название</label>
                  <input id="category-name" type="text" className="input" value={categoryForm.name} onChange={(event) => setCategoryForm({ name: event.target.value })} required />
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={closeCategoryModal}>
                  Отмена
                </button>
                <button type="submit" className="btn btn--primary" disabled={categoryFormLoading}>
                  {categoryFormLoading ? 'Сохранение...' : editingCategory ? 'Сохранить' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isOrderModalOpen && selectedOrder && (
        <div className="modal-overlay" onClick={closeOrderModal}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal__header">
              <h3>Заказ #{selectedOrder.id}</h3>
              <button className="modal__close" onClick={closeOrderModal}>
                ×
              </button>
            </div>
            <div className="modal__body">
              <div className="form-field">
                <strong>Статус</strong>
                <span className={`status-badge status-badge--${selectedOrder.status}`}>{STATUS_LABELS[selectedOrder.status] || selectedOrder.status}</span>
              </div>
              <div className="form-field">
                <strong>Дата</strong>
                <span>{formatDate(selectedOrder.created_at)}</span>
              </div>
              <div className="form-field">
                <strong>Клиент</strong>
                <span>{selectedOrder.customer_name || selectedOrder.user_name || 'Гость'}</span>
              </div>
              <div className="form-field">
                <strong>Телефон</strong>
                <span>{selectedOrder.customer_phone || selectedOrder.user_phone || '—'}</span>
              </div>
              <div className="form-field">
                <strong>Эл. почта</strong>
                <span>{selectedOrder.customer_email || selectedOrder.user_email || '—'}</span>
              </div>
              <div className="form-field">
                <strong>Адрес доставки</strong>
                <span>{selectedOrder.delivery_address || '—'}</span>
              </div>
              <div className="form-field">
                <strong>Способ доставки</strong>
                <span>{selectedOrder.delivery_method || '—'}</span>
              </div>
              <div className="form-field">
                <strong>Способ оплаты</strong>
                <span>{selectedOrder.payment_method || '—'}</span>
              </div>
              <div className="form-field">
                <strong>Комментарий</strong>
                <span>{selectedOrder.notes || 'Без комментария'}</span>
              </div>
              <div className="form-field">
                <strong>Состав заказа</strong>
                <div>
                  {selectedOrder.items?.length ? (
                    selectedOrder.items.map((item, index) => (
                      <div key={`${item.product_id || index}-${index}`} style={{ padding: '8px 0', borderBottom: '1px solid #f0e7df' }}>
                        <div>{item.product_name}</div>
                        <small style={{ color: '#7b6a5f' }}>
                          {item.quantity} шт. × {formatPrice(item.unit_price)}
                        </small>
                      </div>
                    ))
                  ) : (
                    <span>Состав заказа пока недоступен.</span>
                  )}
                </div>
              </div>
              <div className="form-field">
                <strong>Итоговая сумма</strong>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
            <div className="modal__footer">
              <button type="button" className="btn btn--ghost" onClick={closeOrderModal}>
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
