import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';
import { useToast } from '../../context/ToastContext';
import { useCart } from '../../context/CartContext';

const ProfilePage = () => {
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
    logout,
    updateProfile
  } = useAuth();
  const { orders, loading: ordersLoading, fetchOrders } = useOrders();
  const { showToast } = useToast();
  const { addItems } = useCart();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth', { state: { from: { pathname: '/profile' } } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated, fetchOrders]);

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || ''
    });
  }, [user]);

  const ordersCountLabel = useMemo(() => {
    return `${orders.length} ${orders.length === 1 ? 'заказ' : orders.length < 5 ? 'заказа' : 'заказов'}`;
  }, [orders.length]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSettingsSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const result = await updateProfile(formData);
    setSaving(false);

    if (result.success) {
      showToast('Профиль обновлён', { type: 'success' });
    } else {
      showToast(result.error || 'Не удалось обновить профиль', { type: 'error' });
    }
  };

  const handleRepeatOrder = (order) => {
    const preparedItems = (order.items || [])
      .map((item) => ({
        id: Number(item.product_id || item.id || 0),
        name: item.product_name || item.name,
        price: Number(item.unit_price || item.price || 0),
        qty: Number(item.quantity || item.qty || 1),
      }))
      .filter((item) => item.id && item.name);

    if (!preparedItems.length) {
      showToast('Не удалось восстановить состав заказа', { type: 'error' });
      return;
    }

    addItems(preparedItems);
    showToast('Заказ добавлен в корзину', { type: 'success' });
    navigate('/cart');
  };

  if (authLoading) {
    return (
      <div className="page profile-page">
        <div className="profile-page__loading">
          <div className="loading-spinner"></div>
          <p>Загружаем профиль...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Ожидает',
      processing: 'В работе',
      completed: 'Доставлен',
      cancelled: 'Отменён'
    };
    return labels[status] || status;
  };

  const getStatusClass = (status) => {
    const classes = {
      pending: 'profile-order__status--pending',
      processing: 'profile-order__status--processing',
      completed: 'profile-order__status--completed',
      cancelled: 'profile-order__status--cancelled'
    };
    return classes[status] || '';
  };

  const getOrderTimeline = (status) => {
    const cancelled = status === 'cancelled';
    const activeIndexMap = {
      pending: 0,
      processing: 2,
      completed: 3,
      cancelled: 1
    };
    const activeIndex = activeIndexMap[status] ?? 0;
    const steps = [
      { key: 'pending', label: 'Заявка' },
      { key: 'confirmed', label: cancelled ? 'Отмена' : 'Согласование' },
      { key: 'processing', label: 'Сборка' },
      { key: 'completed', label: 'Доставка' }
    ];

    return steps.map((step, index) => ({
      ...step,
      state: cancelled
        ? index === 1
          ? 'cancelled'
          : index < 1
            ? 'done'
            : 'idle'
        : index < activeIndex
          ? 'done'
          : index === activeIndex
            ? 'active'
            : 'idle'
    }));
  };

  return (
    <div className="page profile-page">
      <header className="page__header luxe-page-hero">
        <div className="luxe-page-hero__content">
          <span className="luxe-page-hero__eyebrow">Личный кабинет</span>
          <h2 className="page__title">Ваш профиль</h2>
          <p className="page__subtitle">
            Здесь можно посмотреть историю заказов, быстро повторить понравившийся набор
            и обновить контактные данные для следующего оформления.
          </p>
        </div>
        <div className="luxe-page-hero__aside">
          <div className="luxe-page-hero__mini-card">
            <span className="luxe-page-hero__mini-label">Сейчас в профиле</span>
            <strong>{ordersCountLabel}</strong>
            <span>повтор заказа работает в один клик</span>
          </div>
        </div>
      </header>

      <div className="profile-page__layout">
        <aside className="profile-sidebar">
          <div className="profile-user">
            <div className="profile-user__avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="profile-user__info">
              <h3 className="profile-user__name">{user?.name || 'Пользователь'}</h3>
              <p className="profile-user__email">{user?.email || ''}</p>
              <span className="profile-user__role">
                {user?.role === 'admin'
                  ? 'Администратор'
                  : user?.role === 'manager'
                    ? 'Менеджер'
                    : 'Клиент'}
              </span>
            </div>
          </div>

          <nav className="profile-nav">
            <button
              className={`profile-nav__item ${activeTab === 'orders' ? 'profile-nav__item--active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Мои заказы
            </button>
            <button
              className={`profile-nav__item ${activeTab === 'settings' ? 'profile-nav__item--active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              Настройки
            </button>
            <button
              className="profile-nav__item profile-nav__item--logout"
              onClick={handleLogout}
            >
              Выйти
            </button>
          </nav>
        </aside>

        <main className="profile-main">
          {activeTab === 'orders' && (
            <section className="profile-orders">
              <h3 className="profile-orders__title">История заказов</h3>

              {ordersLoading ? (
                <div className="profile-orders__loading">
                  <div className="loading-spinner"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="profile-orders__empty">
                  <p>У вас пока нет заказов</p>
                  <button
                    className="btn btn--primary"
                    onClick={() => navigate('/catalog')}
                  >
                    Перейти в каталог
                  </button>
                </div>
              ) : (
                <div className="profile-orders__list">
                  {orders.map((order) => (
                    <div key={order.id} className="profile-order">
                      <div className="profile-order__left">
                        <p className="profile-order__id">Заказ #{order.id}</p>
                        <p className="profile-order__date">
                          {new Date(order.created_at || order.date).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                        <p className="profile-order__items">
                          {order.items && order.items.length > 0
                            ? order.items.map((item) => item.product_name || item.name).join(', ')
                            : 'Состав заказа будет доступен после обработки'}
                        </p>
                        <button
                          type="button"
                          className="btn btn--ghost profile-order__repeat"
                          onClick={() => handleRepeatOrder(order)}
                        >
                          Повторить заказ
                        </button>
                        <div className="profile-order__timeline" aria-label="Статус заказа">
                          {getOrderTimeline(order.status).map((step, index, array) => (
                            <div key={`${order.id}-${step.key}`} className={`profile-order__timeline-step profile-order__timeline-step--${step.state}`}>
                              <span className="profile-order__timeline-dot" />
                              <span className="profile-order__timeline-label">{step.label}</span>
                              {index < array.length - 1 && <span className="profile-order__timeline-line" />}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="profile-order__right">
                        <span className="profile-order__price">
                          {Number(order.total || 0).toLocaleString('ru-RU')} ₽
                        </span>
                        <span className={`profile-order__status ${getStatusClass(order.status)}`}>
                          {getStatusLabel(order.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="profile-settings">
              <h3 className="profile-settings__title">Настройки профиля</h3>

              <form className="profile-settings__fields" onSubmit={handleSettingsSubmit}>
                <div className="form-field">
                  <label htmlFor="profile-name">Имя</label>
                  <input
                    id="profile-name"
                    type="text"
                    className="input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-email">Эл. почта</label>
                  <input
                    id="profile-email"
                    type="email"
                    className="input"
                    value={user?.email || ''}
                    disabled
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-phone">Телефон</label>
                  <input
                    id="profile-phone"
                    type="tel"
                    className="input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-address">Адрес</label>
                  <textarea
                    id="profile-address"
                    className="input"
                    rows="3"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Улица, дом, квартира"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-role">Роль</label>
                  <input
                    id="profile-role"
                    type="text"
                    className="input"
                    value={user?.role === 'admin' ? 'Администратор' : user?.role === 'manager' ? 'Менеджер' : 'Клиент'}
                    disabled
                  />
                </div>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Сохраняем...' : 'Сохранить изменения'}
                </button>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
